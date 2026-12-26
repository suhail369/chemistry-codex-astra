import { beforeAll, afterAll, test, expect } from "vitest";
import {
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  disableNetwork,
  enableNetwork,
  getDocFromServer,
  doc,
  getDocs,
  collection,
  type Firestore,
  waitForPendingWrites,
} from "firebase/firestore";
import { recorder, decode } from "../src/firebase/progress";
import { deleteTree } from "../src/firebase/family";
import { readFileSync } from "node:fs";
let env: RulesTestEnvironment;
let a: Firestore, b: Firestore;
const root = "families/o/children/",
  path = root + "a/progress/table";
const meta = {
  moduleId: "table",
  type: "review",
  pack: null,
  total: 1,
} as const;
beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-progress",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (c) => {
    const db = c.firestore();
    await db.doc("families/o").set({
      schemaVersion: 1,
      ownerUid: "o",
      memberEmails: ["o@example.test"],
    });
    for (const id of ["a", "b"])
      await db.doc(root + id).set({ schemaVersion: 1 });
  });
  const client = () =>
    env
      .authenticatedContext("o", {
        email: "o@example.test",
        email_verified: true,
      })
      .firestore() as unknown as Firestore;
  a = client();
  b = client();
});
afterAll(() => env.cleanup());
test("two clients save individual cards, including offline finish", async () => {
  await disableNetwork(a);
  for (const [db, id] of [
    [a, "symbol-1"],
    [b, "family-1"],
  ] as const) {
    const r = recorder(db, "o", "a", meta);
    r.save({
      correct: true,
      missed: [],
      cards: [{ id, box: 2, due: "2027-01-01" }],
    });
    r.finish();
  }
  await waitForPendingWrites(b);
  await enableNetwork(a);
  await waitForPendingWrites(a);
  expect(
    Object.keys((await getDocFromServer(doc(a, path))).data()!.cards),
  ).toHaveLength(2);
  const events = await getDocs(collection(a, root + "a/activity"));
  expect(events.size).toBe(2);
  expect(
    events.docs.every((d) => d.data().finished && d.data().correct === 1),
  ).toBe(true);
});
test("Asha's answers leave Ravi's activity and progress unchanged", async () => {
  const asha = "a",
    ravi = "b";
  async function sibling() {
    return [
      (await getDocFromServer(doc(a, root + ravi + "/progress/table"))).data(),
      (await getDocs(collection(a, root + ravi + "/activity"))).docs.map((d) =>
        d.data(),
      ),
    ];
  }
  const before = await sibling();
  const r = recorder(a, "o", asha, meta);
  r.save({
    correct: false,
    missed: [1],
    cards: [{ id: "symbol-1", box: 1, due: "2027-01-02" }],
  });
  r.finish();
  await waitForPendingWrites(a);
  expect(
    (await getDocFromServer(doc(a, path))).data()!.cards["symbol-1"].box,
  ).toBe(1);
  expect(await sibling()).toEqual(before);
});
test("future versions cannot be decoded or updated", async () => {
  expect(() => decode({ schemaVersion: 2 })).toThrow(
    "Please refresh to update",
  );
  await env.withSecurityRulesDisabled((c) =>
    c.firestore().doc(path).set({ schemaVersion: 2 }),
  );
  await expect(
    env
      .authenticatedContext("o", {
        email: "o@example.test",
        email_verified: true,
      })
      .firestore()
      .doc(path)
      .update({ schemaVersion: 1 }),
  ).rejects.toThrow();
  await env.withSecurityRulesDisabled((c) =>
    c.firestore().doc(path).set({ schemaVersion: 1 }),
  );
});
test("remove just one child including nested data", async () => {
  await deleteTree(a, "o", "a");
  for (const p of [path, root + "a"])
    expect((await getDocFromServer(doc(a, p))).exists()).toBe(false);
  expect((await getDocs(collection(a, root + "a/activity"))).size).toBe(0);
  expect((await getDocFromServer(doc(a, root + "b"))).exists()).toBe(true);
});
