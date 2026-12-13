import {clawLogin} from './device.mjs';
import {api, baseUrl, models, wrap} from './model.mjs';

const login = clawLogin();
const config = {baseUrl, api, models};
const decorate = ({streamFn}) => streamFn ? wrap('openclaw', streamFn) : undefined;

export default {
  id:'apirefill', name:'APIRefill',
  register(host) {
    host.registerProvider({
      id:'apirefill', label:'APIRefill',
      auth:[{...login, async run(ctx) {
        const result = await login.run(ctx);
        if (!ctx.credentialOnly) result.configPatch = {models:{providers:{apirefill:config}}};
        return result;
      }}],
      wrapStreamFn:decorate, wrapSimpleCompletionStreamFn:decorate,
    });
  },
};
