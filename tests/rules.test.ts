import { test, beforeAll, afterAll } from "vitest";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { readFileSync } from "node:fs";
let env: RulesTestEnvironment;
const owner = "owner@example.test",
  guest = "guest@example.test";
const data = {
  schemaVersion: 1,
  ownerUid: "owner",
  memberEmails: [owner, guest],
};
const user = (uid: string, verified = true) =>
  env
    .authenticatedContext(uid, {
      email: uid + "@example.test",
      email_verified: verified,
    })
    .firestore();
const path = "families/owner";
beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-rules",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (c) => {
    await c
      .firestore()
      .doc("config/access")
      .set({ ownerEmails: [owner] });
    await c.firestore().doc(path).set(data);
  });
});
afterAll(() => env.cleanup());
test("deny outsiders and unverified members", async () => {
  for (const db of [
    env.unauthenticatedContext().firestore(),
    user("other"),
    user("guest", false),
  ]) {
    await assertFails(db.doc(path).get());
    await assertFails(db.doc("config/access").get());
    await assertFails(
      db.doc("families/other").set({
        ...data,
        ownerUid: "other",
        memberEmails: ["other@example.test"],
      }),
    );
  }
});
test("only own verified owner can bootstrap", async () => {
  const db = user("owner");
  await assertFails(
    db.doc("families/wrong").set({ ...data, ownerUid: "wrong" }),
  );
  await db.doc(path).delete();
  await assertSucceeds(db.doc(path).set(data));
});
test("invited member can play but cannot delete or invite", async () => {
  const f = user("guest").doc(path);
  await assertSucceeds(f.get());
  const c = f.collection("children").doc("a");
  await assertSucceeds(c.set({ schemaVersion: 1 }));
  await assertSucceeds(
    c.collection("progress").doc("table").set({ schemaVersion: 1 }),
  );
  await assertFails(c.delete());
  await assertFails(f.update({ memberEmails: [guest] }));
});
test("member query and missing document setup check", async () => {
  const db = user("owner");
  await assertSucceeds(
    db
      .collection("families")
      .where("memberEmails", "array-contains", owner)
      .get(),
  );
  await assertFails(user("other").doc("families/other").get());
  await db.doc(path).delete();
  await assertSucceeds(db.doc(path).get());
  const batch = db.batch();
  batch.set(db.doc(path), data);
  batch.set(db.doc(path + "/children/b"), { schemaVersion: 1 });
  await assertSucceeds(batch.commit());
});
