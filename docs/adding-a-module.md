# Adding a learning module

Each future phase needs its own content, route and release review. The current app opens the periodic table module.

| Extension point | How to extend it |
|---|---|
| `src/modules/registry.ts` | Give the module a stable ID, display title and position. Add its route and objective before changing its status from `later` to `open`. |
| `src/activities/registry.ts` | Add the task shape to the activity union and register a renderer that reports the first attempt as a `Result`. Verify the renderer supports tap and keyboard input and can narrate its instructions. |
| `progress/{moduleId}` and activity `moduleId` | Pass the new ID through progress subscriptions, activity writes, daily review and parent reports. Each child keeps a separate progress document per module. |
| `schemaVersion` | When storage changes incompatibly, update the decoder, migration and rules together. Verify both existing documents and a fresh family in the emulator. |
| `src/strings/en.ts` | Add route labels, prompts and feedback to the language strings. Localize facts and memory clues with a fluent reviewer and retain their sources. |
