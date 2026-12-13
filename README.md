# APIRefill for OpenCode, Pi and OpenClaw

[Compare the cost of a workload](https://apirefill.com/calculator) or [estimate a saved session offline](https://apirefill.com/doctor). Both work without an account. If you have a German billing address, you can [create an account](https://apirefill.com/signup) and add prepaid credit from USD 5. No subscription or automatic top-ups. Check [current prices and purchase terms](https://apirefill.com/offer) before adding credit.

| Tool | Start here | What you can check without paying |
| --- | --- | --- |
| OpenCode v2 | [Setup guide and browser login](https://apirefill.com/opencode) | Preview changes to a project, approve a connection and list stored credentials |
| Pi 1.0.4 | [Provider preview](https://apirefill.com/pi) | Load the extension and choose APIRefill from `/login` |
| OpenClaw 2026.12.10 | [Provider preview](https://apirefill.com/openclaw) | Inspect the plugin and sign in through the browser |

## Try a cost estimate

Use Node.js 22 or newer and the [Doctor download](https://apirefill.com/doctor). Extract it into an empty folder and run this command from the extracted `package` directory.

```sh
node cli.mjs doctor --model gpt-6.2-sol --input 10000 --output 1000
```

Doctor uses the rates in the download. Actual usage can differ. Keep session files private. They can include code, credentials or conversations.

## Before you connect

Each tool gets a separate key that can spend the same balance. Approve only a request you just started. Never share a login code. You can [revoke individual keys](https://apirefill.com/chat#api-keys) without disconnecting the other tools. Local sign-out alone leaves the key active.

We verified approval, denial, stored credentials and independent revocation on an empty production account using the Pi and OpenClaw SDKs. The full interactive workflows and paid replies for these previews remain unverified. A coding task can make several requests.

Please keep API keys, session logs and private code out of public issues.
