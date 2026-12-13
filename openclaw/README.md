# APIRefill for OpenClaw

Sign in through the browser and give OpenClaw a separately revocable key for `apirefill/gpt-6.2-sol`. Use OpenClaw 2026.12.10 and Node.js 24.16 or newer.

1. Start with an empty profile. Follow the [OpenClaw installation guide](https://apirefill.com/openclaw). Review the plugin source and requested capabilities before accepting.
2. Check the installed plugin with `openclaw plugins inspect apirefill --json`.
3. Run `openclaw models auth login --provider apirefill --method browser`. If you have multiple agents, explicitly select the intended one. Approve the connection within five minutes.

[Compare costs](https://apirefill.com/calculator) or [create an account](https://apirefill.com/signup) without a card. New accounts start at USD 0. Prepaid credit starts at USD 5. You can buy credit in the EU VAT area, Australia, Switzerland, all 50 US states and Washington, DC, and [10 Canadian provinces and territories](https://apirefill.com/offer#countries). Outside Germany you must buy for personal use and live in your billing country. [Prices and terms](https://apirefill.com/offer).

Approve only a code you started for this tool. Each key can spend your balance. Never share login codes or include them in issues. [Revoke the key](https://apirefill.com/chat#api-keys) to disconnect, even after local sign-out.

We checked browser approval, denial, credential storage, restart and individual revocation using the SDK and an empty production account. Paid replies and the full interactive workflow remain unverified.
