import {constants, lstatSync} from 'node:fs';
import {open} from 'node:fs/promises';
import {createInterface} from 'node:readline';
import {asOf, estimate, rates, usd} from './doctor.mjs';

const limit = 64 * 1024 * 1024;
const invalid = () => Error('Use one local, regular Pi or OpenClaw .jsonl session file up to 64 MiB.');
const count = n => Number.isSafeInteger(n) && n >= 0 && n < 1e15;

// Pi's normalized input excludes both cache counters. Reject ambiguous API-specific formats.
function counters(u) {
  if (!u || !count(u.input) || !count(u.output) ||
      !count(u.cacheRead) || !count(u.cacheWrite)) return;
  const input = u.input + u.cacheRead + u.cacheWrite;
  if (!count(input) || (u.totalTokens !== undefined && u.totalTokens !== input + u.output)) return;
  return {input, output:u.output};
}

export async function usageReport({client, usage, model, input, output, models}) {
  if (!['pi','openclaw'].includes(client) || !usage || input !== undefined || output !== undefined || models) {
    throw Error('Use doctor --client pi|openclaw --usage FILE.jsonl [--model ID] separately from manual estimates.');
  }
  if (model !== undefined && !Object.hasOwn(rates, model)) throw Error('Unknown comparison model. Run doctor --models.');
  if (!/\.jsonl$/i.test(usage) || /^(?:[\\/]{2}|[a-z]+:\/{2})/i.test(usage)) throw invalid();
  const stat = lstatSync(usage);
  if (!stat.isFile() || stat.size > limit || stat.size === 0) throw invalid();
  const file = await open(usage, constants.O_RDONLY | (constants.O_NOFOLLOW || 0));
  const totals = new Map(), seen = new Set();
  const quotes = Object.fromEntries(Object.keys(rates).map(id => [id, 0n]));
  let skipped = 0, duplicates = 0, calls = 0, matched = 0, subtotal = 0n;
  try {
    const current = await file.stat();
    if (!current.isFile() || current.ino !== stat.ino || current.dev !== stat.dev) throw invalid();
    const lines = createInterface({input:file.createReadStream({end:stat.size-1, autoClose:false}), crlfDelay:Infinity});
    for await (const line of lines) {
      if (!line.trim()) continue;
      let entry;
      try { entry = JSON.parse(line); } catch { skipped++; continue; }
      const msg = entry?.type === 'message' && entry.message?.role === 'assistant' ? entry.message :
        entry?.type === 'usage' && client === 'pi' ? entry : null;
      if (!msg) continue;
      const n = counters(msg.usage);
      if (!n || !n.input && !n.output || typeof entry.id !== 'string' || !entry.id || entry.id.length > 128) {
        skipped++;
        continue;
      }
      if (seen.has(entry.id)) { duplicates++; continue; }
      seen.add(entry.id);
      // Only bundled IDs may appear in output. Never echo user-controlled model names.
      const id = typeof msg.model === 'string' && Object.hasOwn(rates, msg.model) ? msg.model : null;
      const row = totals.get(id) ?? {input:0n, output:0n, calls:0, price:0n};
      row.input += BigInt(n.input);
      row.output += BigInt(n.output);
      row.calls++;
      calls++;
      for (const candidate of Object.keys(quotes)) {
        const {micro} = estimate(candidate, n.input, n.output);
        quotes[candidate] += micro;
        if (candidate === id) { row.price += micro; subtotal += micro; matched++; }
      }
      totals.set(id, row);
    }
  } finally { await file.close(); }
  if (!calls) throw Error('No supported usage records found. Check client, format and token counters.');
  const result = ['APIRefill Doctor · ' + (client === 'pi' ? 'Pi' : 'OpenClaw') + ' · offline · rates as of ' + asOf,
    calls + ' usage records. Skipped invalid or empty: ' + skipped + '. Duplicate IDs: ' + duplicates + '.',
    'Estimated USD per recorded request, summed by model. Input includes cache reads and writes.'];
  for (const [id, row] of totals) {
    result.push((id ?? 'Unmatched models') + ' · ' + row.calls + ' records · ' + row.input +
      ' input · ' + row.output + ' output · ' + (id ? usd(row.price) : 'unpriced'));
  }
  result.push('Matched subtotal (' + matched + '/' + calls + '): ' + (matched ? usd(subtotal) : 'unpriced'));
  if (model) result.push('All records at ' + model + ' rates: ' + usd(quotes[model]));
  const cheapest = Object.entries(quotes).sort((a,b) => a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0).slice(0,3);
  result.push('Lowest estimates for all records at identical token counts:',
    ...cheapest.map(([id, price]) => id + '  ' + usd(price)),
    'Estimates only. Actual fees, context limits, model quality and tokenization may differ.');
  return result.join('\n');
}
