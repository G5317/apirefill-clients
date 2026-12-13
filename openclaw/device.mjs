import {setTimeout as delay} from 'node:timers/promises';

export const origin = 'https://apirefill.com';

async function pair(site, client, show, signal, check) {
  const deadline = AbortSignal.timeout(300000);
  const stop = signal ? AbortSignal.any([deadline, signal]) : deadline;
  const post = async (action, data) => {
    check?.();
    const response = await fetch(site + '/api/pair/' + client + '/' + action, {
      method:'POST', redirect:'error', credentials:'omit', headers:{'Content-Type':'application/json'},
      signal:AbortSignal.any([stop, AbortSignal.timeout(12000)]), body:JSON.stringify(data),
    });
    if (!response.ok) throw Error('Connection denied, unavailable or expired. Check your API keys before retrying.');
    return response.json();
  };
  const {code, device} = await post('start', {});
  if (!/^[A-HJ-NP-Z2-9]{10}$/.test(code) || !/^[A-Za-z0-9_-]{43}$/.test(device)) throw Error('Invalid device response.');
  await show({
    verificationUri:site + '/chat?connect=' + client + '#' + client,
    userCode:code.slice(0,5) + '-' + code.slice(5),
    expiresInSeconds:300, intervalSeconds:3,
  });
  for (;;) {
    await delay(3000, undefined, {signal:stop});
    const result = await post('exchange', {device});
    if (result.pending === true) continue;
    if (!/^gw_csk_[A-Za-z0-9_-]{43}$/.test(result.token)) throw Error('Invalid credential response.');
    return result.token;
  }
}

// Pi's OAuth-compatible storage hook. Device authorization yields a revocable API key,
// not a refresh token. The gateway determines validity on every request.
export function piLogin(sandbox = false) {
  const site = sandbox ? 'http://127.0.0.1:3496' : origin;
  return {
  name:sandbox ? 'APIRefill (local sandbox)' : 'APIRefill', isSubscription:false,
  async login(callbacks) {
    const access = await pair(site, 'pi', info => callbacks.onDeviceCode(info), callbacks.signal);
    return {access, refresh:'', expires:Number.MAX_SAFE_INTEGER};
  },
  getApiKey(credentials) { return credentials.access; },
  async refreshToken() { throw Error('Revoke the old key and reconnect APIRefill.'); },
  };
}

export function clawLogin(sandbox = false) {
  const site = sandbox ? 'http://127.0.0.1:3496' : origin;
  const provider = sandbox ? 'apirefill-sandbox' : 'apirefill';
  return {
  id:'browser', kind:'device_code', label:sandbox ? 'APIRefill (local sandbox)' : 'Sign in with APIRefill',
  async run(ctx) {
    if (sandbox && ctx.isRemote) throw Error('Use this preview only on the local sandbox host.');
    const key = await pair(site, 'openclaw', async ({verificationUri, userCode}) => {
      await ctx.prompter.note('Enter ' + userCode + ' at ' + verificationUri +
        ' within five minutes. Never share this code.', 'Connect OpenClaw');
      ctx.assertCurrent?.();
      if (!ctx.isRemote) await ctx.openUrl(verificationUri);
    }, ctx.signal, ctx.assertCurrent);
    return {profiles:[{profileId:provider + ':default', credential:{type:'api_key', provider, key}}]};
  },
  };
}
