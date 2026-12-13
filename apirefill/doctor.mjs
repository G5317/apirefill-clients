import {accessSync, constants, readFileSync, statSync} from 'node:fs';
import {delimiter, isAbsolute, join} from 'node:path';

export const {asOf, microUsdPerMillion: rates} = JSON.parse(readFileSync(new URL('rates.json', import.meta.url), 'utf8'));
const commands = ['opencode', 'pi', 'openclaw', 'hermes', 'cline', 'kilo', 'claude', 'codex', 'code', 'cn', 'aider', 'openhands'];

// A PATH match is only a hint. Never execute discovered commands or inspect user profiles.
export function discover(env = process.env) {
  const dirs = (env.PATH || '').split(delimiter).filter(isAbsolute);
  const suffixes = process.platform === 'win32' ? ['.exe', '.cmd', '.ps1', '.bat', ''] : [''];
  const found = file => {
    try {
      accessSync(file, constants.X_OK);
      return statSync(file).isFile();
    } catch { return false; }
  };
  const names = commands.filter(name => dirs.some(dir => suffixes.some(s => found(join(dir, name + s)))));
  if (process.platform === 'win32' && env.LOCALAPPDATA &&
      found(join(env.LOCALAPPDATA, 'Programs', 'ai.opencode.desktop', 'resources', 'opencode-cli.exe'))) {
    names.push('OpenCode Desktop CLI');
  }
  return names;
}

function tokens(value) {
  if (!/^(0|[1-9]\d{0,14})$/.test(value)) throw Error('Enter whole token counts between 0 and 999999999999999.');
  return BigInt(value);
}

export function usd(micro) {
  return '$' + micro / 1000000n + '.' + String(micro % 1000000n).padStart(6, '0');
}

export function estimate(model, input, output) {
  if (!Object.hasOwn(rates, model)) throw Error('Unknown model. Run doctor --models for the bundled list.');
  const [a, b] = rates[model];
  const micro = (tokens(input) * BigInt(a) + tokens(output) * BigInt(b) + 999999n) / 1000000n;
  return {model, micro, usd: usd(micro)};
}

export function report(args, env = process.env) {
  const lines = ['APIRefill Doctor · offline · rates as of ' + asOf,
    'Found on disk (versions and compatibility unverified): ' + (discover(env).join(', ') || 'none'),
    'Browser sign-in requires OpenCode v2 (tested with 2.5.1). Check your version with opencode --version.',
    'Prepaid credit starts at USD 5. Outside Germany, personal use only. Check billing eligibility: https://apirefill.com/offer#countries'];
  if (args.models) lines.push('Models: ' + Object.keys(rates).join(', '));
  if (args.input !== undefined || args.output !== undefined || args.model !== undefined) {
    if (args.input === undefined || args.output === undefined) throw Error('Include both --input and --output.');
    const {input, output} = args;
    const current = estimate(args.model ?? 'gpt-6.2-sol', input, output);
    lines.push('Estimated USD for ' + input + ' input and ' + output + ' output tokens:',
      current.model + '  ' + current.usd);
    const cheaper = Object.keys(rates).map(id => estimate(id, input, output))
      .filter(x => x.micro < current.micro).sort((a,b) => a.micro < b.micro ? -1 : a.micro > b.micro ? 1 : 0);
    if (cheaper.length) lines.push('Lower cost at the same token counts, without comparing quality:',
      ...cheaper.slice(0,3).map(x => x.model + '  ' + x.usd));
    lines.push('One calculation. Separate calls round individually. Check current rates at https://apirefill.com/pricing');
  } else if (!args.models) {
    lines.push('Estimate: apirefill doctor --model gpt-6.2-sol --input 10000 --output 1000');
  }
  lines.push('Preview setup: apirefill connect opencode');
  return lines.join('\n');
}
