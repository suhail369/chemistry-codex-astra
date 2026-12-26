import { test, beforeAll, afterAll } from "vitest";
import { changeMemberEmail } from "../src/firebase/family";
import type { Firestore } from "firebase/firestore";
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

test("concurrent invitations and revocations do not overwrite membership", async () => {
  const first = user("owner");
  const second = user("owner");
  await Promise.all([
    changeMemberEmail(
      "owner",
      "second@example.test",
      "invite",
      first as unknown as Firestore,
    ),
    changeMemberEmail("owner", guest, "remove", second as unknown as Firestore),
  ]);
  await assertFails(user("guest").doc(path).get());
  await assertSucceeds(user("second").doc(path).get());
  await assertFails(
    changeMemberEmail(
      "owner",
      "other@example.test",
      "invite",
      user("second") as unknown as Firestore,
    ),
  );
});

test("an owner removing a child can delete records after closing them to writes", async () => {
  const ref = user("owner").doc(path + "/children/c");
  const joined = user("second").doc(path + "/children/c");
  await assertSucceeds(ref.set({ schemaVersion: 1 }));
  await assertFails(joined.update({ deleting: true }));
  const record = ref.collection("activity").doc("before");
  await assertSucceeds(record.set({ schemaVersion: 1 }));
  await assertSucceeds(ref.update({ deleting: true }));
  await assertFails(
    joined.collection("activity").doc("late").set({ schemaVersion: 1 }),
  );
  await assertFails(record.update({ schemaVersion: 1 }));
  await assertSucceeds(record.delete());
  await assertSucceeds(ref.delete());
});
