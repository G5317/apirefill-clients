# APIRefill for OpenCode, Pi and OpenClaw

APIRefill is a prepaid AI API gateway for developers. Connect OpenCode v2 with browser sign-in, or use the OpenAI Python SDK with a separate key. [Measure a complete OpenCode bug fix](https://apirefill.com/opencode/cost) with a downloadable project and five local tests. See [model prices and endpoint limits](https://apirefill.com/models), [Codex setup](https://apirefill.com/codex) and [Claude Code setup](https://apirefill.com/claude-code).

The published Doctor preview.4 still displays an outdated Germany-only message. Check the [current purchase regions](https://apirefill.com/offer#countries) before adding credit.

[Compare the cost of a workload](https://apirefill.com/calculator) or [estimate a saved session offline](https://apirefill.com/doctor). Both work without an account. [New accounts](https://apirefill.com/signup) start at USD 0. Prepaid credit starts at USD 5. You can buy credit in the EU VAT area, Australia, Switzerland, all 50 US states and Washington, DC, and [10 Canadian provinces and territories](https://apirefill.com/offer#countries). Outside Germany you must buy for personal use and live in your billing country. No subscription or automatic top-ups. Check [current prices and purchase terms](https://apirefill.com/offer) before adding credit.

| Tool | Start here | What you can check without paying |
| --- | --- | --- |
| OpenCode v2 | [Setup guide and browser login](https://apirefill.com/opencode) | Preview changes to a project, approve a connection and list stored credentials |
| Pi 1.0.4 | [Provider preview](https://apirefill.com/pi) | Load the extension and choose APIRefill from `/login` |
| OpenClaw 2026.12.10 | [Provider preview](https://apirefill.com/openclaw) | Inspect the plugin and sign in through the browser |

## Compare a task before switching providers

For a project with ten requests of 10,000 input and 1,000 output tokens each, budget for 100,000 input and 10,000 output tokens. A tool call can add another request. Include its result in the next input count.

1. [Count a sample prompt locally](https://apirefill.com/token-counter) or use token counts from a past receipt. Keep private source code and credentials out of examples.
2. [Compare OpenRouter and APIRefill by model](https://apirefill.com/openrouter-alternative) for a fixed workload, or [enter your own monthly usage](https://apirefill.com/cheapest-ai-api). Check the model revision and endpoint before comparing prices.
3. Check how many requests fit in $5 on the [MiniMax M4](https://apirefill.com/models/minimax-m4) or [GPT-6.2 Sol](https://apirefill.com/models/gpt-6.2-sol) page. Count cache reads only when confirmed on a receipt.

These checks do not call a model. Running a model request uses prepaid credit.

## Estimate costs and set up OpenCode

Run [APIRefill Doctor](https://www.npmjs.com/package/apirefill) with Node.js 22 or newer. The first command estimates one request using the included rates. The second previews the files for a text-only OpenCode setup in your current project.

```sh
npx apirefill@0.1.0-preview.4 doctor --model gpt-6.2-sol --input 10000 --output 1000
npx apirefill@0.1.0-preview.4 connect opencode
```

For an existing plain JSON configuration, add `--merge` to the preview. Review the changes before adding `--apply`. Follow the [OpenCode guide](https://apirefill.com/opencode) for browser login or image input.

`npx` downloads the package from npm. Doctor analyzes session files locally. Keep those files private. They can include code, credentials or conversations. The [Doctor guide](https://apirefill.com/doctor) includes an offline download and session examples.

## Install from the Pi catalog

With Pi 1.0.4 and Node.js 24.16 or newer, review [the extension](https://pi.dev/packages/apirefill-pi) and install [apirefill-pi](https://www.npmjs.com/package/apirefill-pi) in an empty test profile.

```sh
pi install npm:apirefill-pi
```

Start or restart Pi, type `/login` and select APIRefill. Follow the [Pi guide](https://apirefill.com/pi) to approve the connection.

## Install from ClawHub

[APIRefill on ClawHub](https://clawhub.ai/g5317/plugins/apirefill-openclaw) is a community plugin. Review the [published source](https://github.com/G5317/apirefill-clients/tree/2e6149cea1f7337daaaa7e27396deb7367515af0/openclaw) and requested capabilities before approving installation.

```sh
openclaw plugins install clawhub:apirefill-openclaw@0.1.0-preview.2
openclaw plugins inspect apirefill --json
openclaw models auth login --provider apirefill --method browser
```

OpenClaw 2026.12.10 loaded the provider in our test and reported `provenance-invalid` for the community install. It could not verify the plugin as an official release. Review the files and the [ClawHub scan report](https://clawhub.ai/g5317/plugins/apirefill-openclaw/security-audit?version=0.1.0-preview.2) before use. The SHA-256 of the downloaded archive matched the submitted file.

```text
25ceb2537d0934756a448b7aa212d62fc3551d5a9306f39814b5b462c15ea697
```

## Before you connect

Each tool gets a separate key that can spend the same balance. Approve only a request you just started. Never share a login code. You can [revoke individual keys](https://apirefill.com/chat#api-keys) without disconnecting the other tools. Local sign-out alone leaves the key active.

We verified approval, denial, stored credentials and independent revocation on an empty production account using the Pi and OpenClaw SDKs. The full interactive workflows and paid replies for these previews remain unverified. A coding task can make several requests.

Please keep API keys, session logs and private code out of public issues.
