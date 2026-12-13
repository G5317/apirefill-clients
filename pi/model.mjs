import {createHash} from 'node:crypto';
import {origin} from './device.mjs';

export const baseUrl = origin + '/v1';
export const api = 'openai-completions';
export const models = [{
  id:'gpt-6.2-sol', name:'GPT-6.2 Sol · APIRefill', api, reasoning:false, input:['text'],
  contextWindow:65536, maxTokens:8192,
  cost:{input:0.8, output:4, cacheRead:0.8, cacheWrite:0.8},
  compat:{supportsStore:false, supportsDeveloperRole:false, supportsReasoningEffort:false,
    supportsUsageInStreaming:true, maxTokensField:'max_tokens'},
}];

// Use the client's persisted turn identity. Network retries reuse it, including
// after a restart. Tool results have their own call ID. No text goes in headers.
export function requestID(client, model, context, options) {
  const turn = context.messages.findLast(m => m.role === 'user' || m.role === 'toolResult');
  if (!Number.isSafeInteger(turn?.timestamp) || turn.timestamp < 1) {
    throw Error('APIRefill requires a timestamped turn to prevent duplicate charges.');
  }
  const bytes = createHash('sha256').update(JSON.stringify([
    client, model.id, options.sessionId, turn.role, turn.timestamp, turn.toolCallId, turn.content,
  ])).digest().subarray(0,16);
  bytes[6] = (bytes[6] & 15) | 80;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = bytes.toString('hex');
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}

export function wrap(client, stream) {
  return (model, context, options = {}) => {
    if (model.baseUrl !== baseUrl || model.provider !== 'apirefill') throw Error('Unexpected APIRefill endpoint.');
    const headers = Object.fromEntries(Object.entries(options.headers ?? {}).filter(([k]) => k.toLowerCase() !== 'idempotency-key'));
    headers['Idempotency-Key'] = requestID(client, model, context, options);
    return stream(model, context, {...options, headers});
  };
}
