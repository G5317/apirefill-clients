import {streamSimple} from '@earendil-works/pi-ai/api/openai-completions';
import {piLogin} from './device.mjs';
import {api, baseUrl, models, wrap} from './model.mjs';

export default function register(pi) {
  pi.registerProvider('apirefill', {
    name:'APIRefill', baseUrl, api, models, oauth:piLogin(),
    streamSimple:wrap('pi', streamSimple),
  });
}
