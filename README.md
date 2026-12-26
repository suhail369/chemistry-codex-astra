# Element Town

Element Town is a family learning app for the periodic table. Children meet 30 elements across six packs, practise symbols and families, and return for spaced reviews. Adults can view each child’s progress in the PIN-gated parent section.

## Run locally

Use Node 22 or later and Java 25 or later for the Firebase emulators.

```sh
npm ci
npx playwright install chromium
npm run dev
```

The development server’s `/?preview#/who` route opens sample child profiles. Their learning progress stays in that browser. For the parent section and cross-session Firebase testing, start the emulators in a second terminal.

```sh
npx firebase emulators:start --project demo-town --only auth,firestore
```

Use the emulator’s REST interface to create `config/access` with an `ownerEmails` array containing a fictitious lowercase Google email. Open the app without the preview query, then create the matching account in the Auth emulator’s Google sign-in dialog. On the player picker, choose **Parents** and enter the household PIN.

## Verify

Run these commands with standalone emulators stopped so the test command can start its own.

```sh
npm test
npm run build
npx firebase emulators:exec --project demo-town --only auth,firestore "npx vitest run tests && npx playwright test"
```

## Firebase setup for release review

1. Create a Firebase project on the Spark plan with Google Analytics off.
2. Create the Firestore database in `asia-south1` (Mumbai). This location cannot be changed later.
3. Enable Google sign-in under Authentication.
4. Create `config/access` in the Firebase console. Set `ownerEmails` to an array containing the owner’s lowercase Google email.
5. Register a web app and copy its Firebase configuration values into a local `.env.local` using [the example](.env.example).
6. Review and fill in the **Checked by** column in [the content review](docs/content-review.md).

After release approval, deploy the Firestore rules before Firebase Hosting. At the hosted URL, the owner can sign in and create the real child profiles. Confirm that an account without an invitation cannot access the family.

See [adding a module](docs/adding-a-module.md) for the extension points. Periodic table data comes from [PubChem](https://pubchem.ncbi.nlm.nih.gov/periodic-table/).
