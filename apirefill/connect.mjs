import {lstatSync, readdirSync, readFileSync, realpathSync, writeFileSync, mkdirSync} from 'node:fs';
import {isAbsolute, join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {rates} from './doctor.mjs';
import {projectEdit} from './project.mjs';

export function provider() {
  const models = Object.fromEntries(Object.keys(rates).map(id => [id, {
    name: id, capabilities: {tools: true, input: ['text'], output: ['text']},
    limit: {context: 65536, output: 8192},
  }]));
  return {name:'apirefill', env:['APIREFILL_API_KEY'], package:'@opencode/ai/providers/openai-compatible',
    settings:{baseURL:'https://apirefill.com/v1'}, models};
}

const info = file => lstatSync(file, {throwIfNoEntry:false});
const loginArgs = ['auth', 'login', 'apirefill', '--method', 'browser', '--standalone'];

function verifyCLI(cli) {
  if (!cli || !isAbsolute(cli) || !info(cli)?.isFile() ||
      (process.platform === 'win32' && !cli.toLowerCase().endsWith('.exe'))) {
    throw Error('Use --cli with the absolute path to a trusted OpenCode v2 executable.');
  }
  const version = spawnSync(cli, ['--version'], {encoding:'utf8', timeout:10000, shell:false});
  if (version.status !== 0 || !/^(?:opencode\s+)?v?2\.\d+\.\d+/.test(version.stdout.trim())) {
    throw Error('OpenCode v2 required. No upgrade or configuration change was made.');
  }
}

export function connect({dir = process.cwd(), apply = false, login = false, cli, merge = false, undo = false} = {}) {
  if ((merge && undo) || ((merge || undo) && login)) throw Error('Run merge, undo and sign-in separately.');
  if (login && !apply) throw Error('Browser sign-in requires --apply --login and --cli.');
  if (cli && !login) throw Error('Use --cli only with --apply --login.');
  if (login) verifyCLI(cli);
  const root = realpathSync(dir);
  if (!info(root).isDirectory()) throw Error('Choose an existing project directory.');
  const dirs = ['.opencode', '.opencode/plugins', '.opencode/plugins/apirefill'].map(p => join(root, p));
  for (const path of dirs) {
    const stat = info(path);
    if (stat && (!stat.isDirectory() || stat.isSymbolicLink())) throw Error('Unsafe plugin directory. No files changed.');
  }
  if (info(dirs[2]) && readdirSync(dirs[2]).some(name => name !== 'index.ts')) {
    throw Error('Existing plugin directory preserved. Check its contents before continuing.');
  }
  for (const file of ['opencode.jsonc', '.opencode/opencode.json', '.opencode/opencode.jsonc',
    '.opencode/plugins/apirefill.ts', '.opencode/plugins/apirefill.js', '.opencode/plugins/apirefill.mjs']) {
    if (info(join(root, file))) throw Error('Existing configuration or plugin. Use the manual merge instructions at https://apirefill.com/docs#opencode');
  }
  const config = {$schema:'https://opencode.ai/config.json', providers:{apirefill:provider()}};
  const plugin = readFileSync(new URL('plugin.mjs', import.meta.url), 'utf8');
  const prepare = () => {
    for (const path of dirs) if (!info(path)) mkdirSync(path, {mode:0o700});
  };
  if (merge || undo) {
    return projectEdit({config:join(root,'opencode.json'), plugin:join(dirs[2],'index.ts'),
      marker:join(dirs[0],'apirefill-merge.json'), source:plugin, provider:config.providers.apirefill,
      undo, apply, prepare});
  }
  const files = [
    ['opencode.json', JSON.stringify(config, null, 2) + '\n'],
    ['.opencode/plugins/apirefill/index.ts', plugin],
  ];
  const pending = files.filter(([relative, content]) => {
    const path = join(root, relative);
    const stat = info(path);
    if (!stat) return true;
    if (!stat.isFile() || stat.size !== Buffer.byteLength(content) || readFileSync(path, 'utf8') !== content) {
      throw Error('Existing ' + relative + ' preserved. Merge manually at https://apirefill.com/docs#opencode');
    }
    return false;
  });
  const result = pending.map(([name]) => (apply ? 'Created ' : 'Would create ') + name);
  if (!pending.length) result.push('Matching APIRefill files already present.');
  if (!apply) return [...result, 'Preview only. Add --apply in a trusted project to create missing files.'].join('\n');
  if (pending.length) {
    prepare();
    for (const [file, content] of pending) writeFileSync(join(root,file), content, {flag:'wx', mode:0o600});
  }
  if (login) {
    const child = spawnSync(cli, loginArgs, {cwd:root, stdio:'inherit', shell:false});
    if (child.status !== 0) throw Error('Setup files are present. Sign-in did not finish. Check your API keys before retrying.');
    result.push('OpenCode login command completed. Verify the connection in OpenCode.');
  } else {
    result.push('From this directory, use OpenCode v2: opencode ' + loginArgs.join(' '));
  }
  return result.join('\n');
}
