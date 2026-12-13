import {createHash, randomUUID} from 'node:crypto';
import {lstatSync, readFileSync, renameSync, unlinkSync, writeFileSync} from 'node:fs';

const hash = text => createHash('sha256').update(text).digest('hex');
const isObject = x => x && typeof x === 'object' && !Array.isArray(x);
const invalid = () => Error('Use plain opencode.json with unique keys and no existing APIRefill provider. No configuration changed.');

function read(file) {
  const stat = lstatSync(file);
  if (!stat.isFile() || stat.nlink !== 1 || stat.size > 2**20) throw invalid();
  const raw = readFileSync(file);
  const text = raw.toString('utf8');
  if (!raw.equals(Buffer.from(text))) throw invalid();
  return text;
}

// Insert exactly one property. Keep the original text, including indentation,
// line endings and any unrelated credentials, out of the installation record.
function insert(text, provider) {
  let obj;
  try { obj = JSON.parse(text); } catch { throw invalid(); }
  if (!isObject(obj) || (Object.hasOwn(obj,'providers') && !isObject(obj.providers)) ||
      Object.hasOwn(obj.providers ?? {},'apirefill') ||
      Object.keys(obj.providers ?? {}).some(id => id.toLowerCase() === 'apirefill') ||
      JSON.stringify(obj.plugins ?? []).toLowerCase().includes('apirefill')) throw invalid();
  // Conservative round trip rejects duplicate keys, alternate escapes and lossy numbers.
  const compact = text.replace(/"(?:\\.|[^"\\])*"|\s+/g, token => token.startsWith('"') ? token : '');
  if (compact !== JSON.stringify(obj)) throw invalid();
  const target = obj.providers ?? obj;
  const property = obj.providers ? {apirefill:provider} : {providers:{apirefill:provider}};
  const marker = obj.providers ? /"providers"\s*:\s*\{/g : /\{/g;
  const match = marker.exec(text);
  if (!match) throw invalid();
  const offset = marker.lastIndex;
  const added = JSON.stringify(property).slice(1,-1) + (Object.keys(target).length ? ',' : '');
  const after = text.slice(0,offset) + added + text.slice(offset);
  // A nested key called providers may precede the root one. Never edit it.
  try {
    const changed = JSON.parse(after);
    const actual = changed.providers?.apirefill;
    if (JSON.stringify(actual) !== JSON.stringify(provider)) throw invalid();
    delete changed.providers.apirefill;
    if (!obj.providers) delete changed.providers;
    if (JSON.stringify(changed) !== compact) throw invalid();
  } catch { throw invalid(); }
  if (Buffer.byteLength(after) > 2**20) throw invalid();
  return {after,offset,length:added.length};
}

function replace(file, before, after) {
  const temp = file + '.' + randomUUID() + '.tmp';
  const mode = lstatSync(file).mode & 0o777;
  writeFileSync(temp,after,{flag:'wx',mode:mode & 0o600});
  try {
    if (read(file) !== before) throw Error('Project changed during setup. Review your files.');
    renameSync(temp,file);
  } catch (e) { unlinkSync(temp); throw e; }
}

export function projectEdit({config, plugin, source, marker, provider, undo, apply, prepare}) {
  const before = read(config);
  if (undo) {
    let saved;
    try { saved = JSON.parse(read(marker)); } catch { throw Error('No valid APIRefill merge record. Files preserved.'); }
    const {offset,length} = saved ?? {};
    if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(length) || offset < 1 || length < 1 ||
        hash(before) !== saved.after || read(plugin) !== source) throw Error('Project or plugin changed. Files preserved.');
    const original = before.slice(0,offset) + before.slice(offset+length);
    if (hash(original) !== saved.before || insert(original,provider).after !== before) throw invalid();
    if (!apply) return 'Would undo the recorded merge and remove the matching plugin. Add --apply to confirm.';
    replace(config,before,original);
    unlinkSync(plugin);
    unlinkSync(marker);
    return 'Restored opencode.json and removed the merged plugin. Revoke its key in your APIRefill account.';
  }
  if (lstatSync(marker,{throwIfNoEntry:false}) || lstatSync(plugin,{throwIfNoEntry:false})) {
    throw Error('Existing merge record or plugin. Files preserved.');
  }
  const {after,offset,length} = insert(before,provider);
  if (!apply) return 'Would add the APIRefill provider, plugin and undo record. Add --merge --apply to confirm.';
  prepare();
  writeFileSync(marker,JSON.stringify({before:hash(before),after:hash(after),offset,length}),{flag:'wx',mode:0o600});
  try {
    writeFileSync(plugin,source,{flag:'wx',mode:0o600});
    try { replace(config,before,after); } catch (e) { unlinkSync(plugin); throw e; }
  } catch (e) { unlinkSync(marker); throw e; }
  return 'Merged APIRefill. Preview reversal with connect opencode --undo in the same project.';
}
