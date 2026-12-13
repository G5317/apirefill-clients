// OpenCode 2.5.1 server plugin. Place in .opencode/plugins/apirefill/index.ts.
// The command's stdout is the private credential pipe. Only instructions go to stderr.
const origin = 'https://apirefill.com';

async function connect(base) {
  const post = async (action, data) => {
    const r = await fetch(base + '/api/opencode/' + action, {
      method: 'POST', redirect: 'error', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data), signal: AbortSignal.timeout(12000),
    });
    if (!r.ok) throw new Error();
    return r.json();
  };
  const {device, code} = await post('start', {});
  if (!/^[A-Za-z0-9_-]{43}$/.test(device) || !/^[A-HJ-NP-Z2-9]{10}$/.test(code)) throw new Error();
  const url = base + '/chat?connect=opencode#opencode';
  console.error('Open ' + url + ' and enter ' + code.slice(0,5) + '-' + code.slice(5) + ' within 5 minutes. Never share this code.');
  const {spawn} = await import('node:child_process');
  const launch = process.platform === 'win32' ? ['rundll32.exe', 'url.dll,FileProtocolHandler', url]
    : [process.platform === 'darwin' ? 'open' : 'xdg-open', url];
  if (process.env.BROWSER !== 'none') {
    spawn(launch[0], launch.slice(1), {stdio:'ignore', detached:true}).on('error', () => {}).unref();
  }
  const until = Date.now() + 300000;
  while (Date.now() < until) {
    await new Promise(resolve => setTimeout(resolve, 3000));
    const data = await post('exchange', {device});
    if (data.pending === true) continue;
    if (!/^gw_csk_[A-Za-z0-9_-]{43}$/.test(data.token)) throw new Error();
    process.stdout.write(data.token);
    return;
  }
  throw new Error();
}

export default {
  id: 'apirefill',
  async setup(ctx) {
    await ctx.integration.transform(editor => {
      // Provider integrations may load after this transform. update creates the entry.
      const script = '(' + connect.toString() + ')(' + JSON.stringify(origin) +
        ').catch(()=>{console.error("Connection failed, denied or expired. Check your API keys and try again.");process.exitCode=1})';
      editor.method.update({integrationID: 'apirefill', method: {
        id: 'browser', type: 'command', label: 'Sign in with APIRefill', command: ['node', '-e', script],
      }});
    });
  },
};
