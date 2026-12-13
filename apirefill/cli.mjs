#!/usr/bin/env node
import {parseArgs} from 'node:util';
import {report} from './doctor.mjs';
import {usageReport} from './usage.mjs';
import {connect} from './connect.mjs';

const [command = 'doctor', ...args] = process.argv.slice(2);
const str = {type:'string'}, flag = {type:'boolean'};
const help = [
  'apirefill doctor [--models] [--model ID --input N --output N]',
  'apirefill doctor --client pi|openclaw --usage FILE.jsonl [--model ID]',
  'apirefill connect opencode [--dir PATH] [--apply [--login --cli ABSOLUTE_PATH]]',
  'apirefill connect opencode --merge|--undo [--dir PATH] [--apply]',
  'Default: offline, no writes. Use only a trusted project and CLI.',
].join('\n');

try {
  if (command === '--help' || command === 'help') console.log(help);
  else if (command === 'doctor') {
    const {values} = parseArgs({args, options:{input:str, output:str, model:str, models:flag, client:str, usage:str}});
    console.log(values.usage !== undefined || values.client !== undefined ? await usageReport(values) : report(values));
  } else if (command === 'connect' && args[0] === 'opencode') {
    const {values} = parseArgs({args:args.slice(1), options:{dir:str, apply:flag, login:flag, cli:str, merge:flag, undo:flag}});
    console.log(connect(values));
  } else throw Error(help);
} catch (error) {
  // Do not echo arbitrary option values or configuration contents.
  const reason = error.code?.startsWith('ERR_PARSE_ARGS') ? help :
    error.code ? 'Check project path and permissions (' + error.code + ').' : error.message;
  console.error('APIRefill: ' + reason);
  process.exitCode = 1;
}
