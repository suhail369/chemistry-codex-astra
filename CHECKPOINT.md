# Element Town · Checkpoint A

Open [the twelve captured views](checkpoint/index.html) in a browser, or run the interactive preview.

Use Node 22.24 or later. Run `npm ci` and `npm run dev`. Append `/?preview#/who` to the local origin for the development-only sample profiles. Select a picture, search for sodium, open its card and choose **Tell me more**. Select the profile in the header to switch players. Preview data stays in memory. Sound controls currently store a mute preference. Activities and audio begin after approval.

For normal development use Java 25 on PATH and start `npx firebase emulators:start --project demo-town --only auth,firestore`. Seed the emulator's config/access document with ownerEmails containing the lowercase test Google email, then open the local origin without the preview query. Never use real family data in the emulator. Production settings are listed in .env.example.

Run `npm test`, `npm run build`, and, with standalone emulators stopped, `npx firebase emulators:exec --project demo-town --only auth,firestore "npx vitest run tests"`.

The [element dataset](https://github.com/datasets/periodic-table) comes from [PubChem](https://pubchem.ncbi.nlm.nih.gov/periodic-table/). The [Royal Society of Chemistry](https://periodic-table.rsc.org/element/11/sodium) provides the sodium example. Full lesson content, hazards, parent credits and editorial sign-off belong to the later content and parent tasks. The preview is for design review.
