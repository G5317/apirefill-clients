# APIRefill for Pi

Use browser sign-in to connect Pi to your prepaid APIRefill account. This preview lists `apirefill/gpt-6.2-sol`.

## Setup with Pi 1.0.4 and Node.js 24.16 or later

1. Download the [Pi preview](https://apirefill.com/pi) or use this package directory. Review the files and start with an empty profile.
2. In the package directory run `npm install --ignore-scripts --no-audit --no-fund`, then `pi --extension ./index.mjs`.
3. Type `/login` and select APIRefill. Confirm the code in the browser within five minutes. Load the extension again when restarting Pi.

[Compare costs](https://apirefill.com/calculator) or [create an account](https://apirefill.com/signup) without a card. New accounts start at USD 0. Prepaid credit starts at USD 5. You can buy credit in the EU VAT area, Australia, Switzerland, all 50 US states and Washington, DC, and [10 Canadian provinces and territories](https://apirefill.com/offer#countries). Outside Germany you must buy for personal use and live in your billing country. [Prices and terms](https://apirefill.com/offer).

Approve only a code you started for this tool. Each key can spend your balance. Never share login codes or include them in issues. [Revoke the key](https://apirefill.com/chat#api-keys) to disconnect, even after local sign-out.

We checked browser approval, denial, credential storage, restart and individual revocation using the SDK and an empty production account. Paid replies and the full interactive workflow remain unverified.
