# Element Town · Checkpoint A

Open [the twelve captured views](checkpoint/index.html) in a browser, or run the interactive preview.

Use Node 22.24 or later. Run `npm ci` and `npm run dev`. Append `/?preview#/who` to the local origin for the development-only sample profiles. Select a picture, choose Periodic table, search for sodium, open its card and choose **Tell me more**. Select the profile in the header to switch players. See the Checkpoint B notes below for the current behaviour.

For normal development use Java 25 on PATH and start `npx firebase emulators:start --project demo-town --only auth,firestore`. Seed the emulator's config/access document with ownerEmails containing the lowercase test Google email, then open the local origin without the preview query. Never use real family data in the emulator. Production settings are listed in .env.example.

Run `npm test`, `npm run build`, and, with standalone emulators stopped, `npx firebase emulators:exec --project demo-town --only auth,firestore "npx vitest run tests"`.

The [element dataset](https://github.com/datasets/periodic-table) comes from [PubChem](https://pubchem.ncbi.nlm.nih.gov/periodic-table/). The [Royal Society of Chemistry](https://periodic-table.rsc.org/element/11/sodium) provides the sodium example. Full lesson content, hazards, parent credits and editorial sign-off belong to the later content and parent tasks. The preview is for design review.

## Checkpoint B

The current interactive preview now opens the learning home after a player is chosen. The older gallery shows the Checkpoint A visual review. In preview mode, progress and read-aloud preferences are now stored locally for each sample profile. Use the same browser and origin each time. Clearing site data removes this preview history. Signed-in families use Firestore.

For a local preview, run `npm run dev -- --host 127.0.0.1 --port 5182 --strictPort` and open [Element Town](http://127.0.0.1:5182/?preview#/who). The logo returns home. The profile switches players. The header speaker mutes feedback effects. Each yellow speaker reads the nearby instruction using a supported browser voice.

- Day 1. Use a different profile for each player. Start Pack 1 and let each child attempt the introduction, mission and test without help. Note any place they need assistance.
- Day 2. Return for Daily review. A missed card returns tomorrow. A correct first try schedules the next review three days later.
- Day 5. Before opening the site, say hydrogen, carbon, nitrogen, oxygen and calcium. Ask each child to write the symbols on paper. Count the correct answers separately, then play Daily review.
- Record whether either child felt it was babyish or asked to play again. If either recalls fewer than three symbols, revise the clues and activities before adding another pack.

The intro and five Pack 1 entries are listed in [the content review](docs/content-review.md). The town test stays locked until the later packs exist and their timing requirements are met. Parent reporting is outside this checkpoint.
