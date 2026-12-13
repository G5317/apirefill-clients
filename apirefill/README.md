# APIRefill Doctor and OpenCode setup · preview

This preview runs on Node.js 22 or newer. It includes a local cost estimate, project setup and the browser sign-in plugin from [APIRefill](https://apirefill.com/docs#opencode). Download the archive directly from [APIRefill](https://apirefill.com/doctor). You can [compare costs without downloading](https://apirefill.com/calculator) or [create an account](https://apirefill.com/signup). New accounts start at USD 0. Prepaid credit starts at USD 5. You can buy credit in the EU VAT area, Australia, Switzerland, all 50 US states and Washington, DC, and [10 Canadian provinces and territories](https://apirefill.com/offer#countries). Outside Germany you must buy for personal use and live in your billing country. [Prices and terms](https://apirefill.com/offer).

## From the downloaded archive

Extract the archive into a new directory. Review the files, open the extracted `package` directory and run `node cli.mjs doctor`. No dependency installation or build is needed. The setup command targets the current directory unless you supply `--dir`. Always select the intended project explicitly when running from the package directory.

## From the source directory

```sh
node cli.mjs doctor
node cli.mjs doctor --models
node cli.mjs doctor --model gpt-6.2-sol --input 10000 --output 1000
node cli.mjs connect opencode --dir /path/to/your/project
```

By default Doctor only checks file names on PATH and the Windows OpenCode Desktop location. It never executes those programs or sends telemetry. A match does not establish compatibility. The estimate uses the included USD price list and rounds once per request. Separate requests can cost more due to rounding. Other models can use different token counts. Check [current prices](https://apirefill.com/pricing) before purchasing.

## Estimate one Pi or OpenClaw session

```sh
node cli.mjs doctor --client pi --usage /path/to/selected.jsonl
node cli.mjs doctor --client openclaw --usage /path/to/selected.jsonl --model gpt-6.2-sol
```

Only select a local session file you intend to analyze. Session files may contain private messages and tool output. The command parses each line locally in memory and prints only counts, known catalog IDs and estimates. It never uploads the file, scans session folders or saves a copy. Use a regular JSONL file up to 64 MiB. No API key, account or running client is needed.

The importer counts assistant messages and Pi usage entries across the entire file, including branches. It expects a unique entry ID and normalized `input`, `output`, `cacheRead` and `cacheWrite` counters. Both cache counters are added to input. If `totalTokens` is present it must match the sum. Duplicate IDs, malformed records and unsupported counters are excluded. Compare the matched subtotal only with the records it covers. The optional target and three lowest estimates apply to all counted records, including unmatched models. These figures do not represent past payments or guarantee model compatibility.

## Connect a trusted project

Check the preview above, then add `--apply` to create the two files below in a fresh project. The command keeps your chosen default model and refuses conflicting project files. It does not check your global configuration for conflicts.

For an existing plain JSON configuration, preview with `node cli.mjs connect opencode --merge --dir /path/to/project` and add `--apply` to confirm. Back up your project first. This inserts one property without rewriting other values and records hashes and offsets in `.opencode/apirefill-merge.json`. To reverse that merge, use the same command with `--undo` instead of `--merge`. Review the preview before adding `--apply`. Use the same CLI version. The command stops if the plugin or configuration has changed since the merge. Empty directories may remain. Revocation is separate. Comments, duplicate keys, existing APIRefill entries and some nonstandard formatting require a [manual merge](https://apirefill.com/docs#opencode).

- `opencode.json` contains the APIRefill provider and model list.
- `.opencode/plugins/apirefill/index.ts` contains executable plugin code. Review it before starting OpenCode.

Run OpenCode v2 in that project. The browser method was tested on 2.5.1. Use a trusted OpenCode binary and a trusted Node installation on PATH. The desktop CLI and your terminal command may have different versions.

```sh
opencode auth login apirefill --method browser --standalone
opencode auth list --standalone
```

Alternatively use `node cli.mjs connect opencode --dir /path/to/your/project --apply --login --cli /absolute/path/to/opencode` to check the major version and start login in one step. On Windows choose the full path to the v2 executable ending in .exe. Only approve the code you just requested. The connection can spend your balance. Never share the code. Select `apirefill/gpt-6.2-sol` in OpenCode for a paid request.

To disconnect, revoke the corresponding key in [My account](https://apirefill.com/chat), then sign out in OpenCode. Local logout alone leaves the gateway key valid. If sign-in was interrupted, check the account for an unused key. To undo setup, remove only the files created by the preview after checking for subsequent edits. A filesystem error during setup may leave one file behind.
