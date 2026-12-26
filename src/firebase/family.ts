import {
  doc,
  collection,
  onSnapshot,
  where,
  query,
  getDoc,
  getDocFromServer,
  getDocsFromServer,
  addDoc,
  arrayUnion,
  arrayRemove,
  updateDoc,
  writeBatch,
  serverTimestamp,
  type Firestore,
} from "firebase/firestore";
import { db, auth, check, report } from "./app";
export interface Child {
  id: string;
  name: string;
  icon: string;
  readAloud: boolean;
  introSeen: boolean;
  deleting?: boolean;
}
type Input = Omit<Child, "id" | "introSeen" | "deleting">;
export interface Family {
  id: string;
  ownerUid: string;
  memberEmails: string[];
  children: Child[];
}
const family = (id: string) => doc(db, "families", id);
const children = (id: string) => collection(family(id), "children");
const childData = (c: Input) => ({
  ...c,
  introSeen: false,
  schemaVersion: 1,
  createdAt: serverTimestamp(),
});
async function pinHash(
  pin: string,
  salt = crypto.getRandomValues(new Uint8Array(16)),
) {
  if (!/^\d{4}$/.test(pin)) throw Error("PIN");
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pin),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: 600000 },
    key,
    256,
  );
  return {
    salt: Array.from(salt),
    hash: btoa(String.fromCharCode(...new Uint8Array(bits))),
  };
}
export async function checkPin(id: string, pin: string) {
  const stored = check((await getDoc(family(id))).data()!).pin as {
    hash: string;
    salt: number[];
  };
  return (await pinHash(pin, new Uint8Array(stored.salt))).hash === stored.hash;
}
export async function setPin(id: string, pin: string) {
  await updateDoc(family(id), { pin: await pinHash(pin) });
}
export function changeMemberEmail(
  id: string,
  email: string,
  action: "invite" | "remove",
  store = db,
) {
  const value = email.trim().toLowerCase();
  return updateDoc(doc(store, "families", id), {
    memberEmails: action === "invite" ? arrayUnion(value) : arrayRemove(value),
  });
}
export async function canSetup() {
  try {
    return !(await getDocFromServer(family(auth.currentUser!.uid))).exists();
  } catch {
    return false;
  }
}
export function watchMyFamily(cb: (f: Family | null) => void) {
  const email = auth.currentUser?.email?.toLowerCase();
  if (!email || !auth.currentUser?.emailVerified) {
    cb(null);
    return () => {};
  }
  let stop: () => void = () => {};
  const unsubscribe = onSnapshot(
    query(
      collection(db, "families"),
      where("memberEmails", "array-contains", email),
    ),
    { includeMetadataChanges: true },
    (snap) => {
      stop();
      const entry =
        snap.docs.find((d) => d.id === auth.currentUser?.uid) ?? snap.docs[0];
      if (!entry) {
        if (!snap.metadata.fromCache) cb(null);
        return;
      }
      const data = entry.data();
      try {
        check(data);
      } catch (e) {
        report(e);
        return;
      }
      stop = onSnapshot(
        children(entry.id),
        (s) => {
          try {
            const list = s.docs.map(
              (d) => ({ ...check(d.data()), id: d.id }) as unknown as Child,
            );
            cb({
              id: entry.id,
              ownerUid: data.ownerUid,
              memberEmails: data.memberEmails,
              children: list,
            });
          } catch (e) {
            report(e);
          }
        },
        report,
      );
    },
    report,
  );
  return () => {
    stop();
    unsubscribe();
  };
}
export async function createFamily(list: Input[], pin: string) {
  const user = auth.currentUser!;
  if (!list.length || list.length > 10 || !(await canSetup()))
    throw Error("Setup unavailable");
  const batch = writeBatch(db);
  batch.set(family(user.uid), {
    ownerUid: user.uid,
    memberEmails: [user.email!.toLowerCase()],
    schemaVersion: 1,
    createdAt: serverTimestamp(),
    pin: await pinHash(pin),
  });
  list.forEach((c) => batch.set(doc(children(user.uid)), childData(c)));
  await batch.commit();
}
export async function addChild(id: string, c: Input) {
  if ((await getDocsFromServer(children(id))).size >= 10)
    throw Error("Family full");
  await addDoc(children(id), childData(c));
}
export async function updateChild(
  id: string,
  c: string,
  change: Partial<Omit<Child, "id">>,
) {
  await updateDoc(doc(children(id), c), change);
}
export function removeChild(id: string, c: string) {
  return deleteTree(db, id, c);
}
export async function deleteTree(store: Firestore, id: string, c: string) {
  const ref = doc(store, "families", id, "children", c);
  await updateDoc(ref, { deleting: true });
  const nested = (
    await Promise.all(
      ["progress", "activity"].map((kind) =>
        getDocsFromServer(collection(ref, kind)),
      ),
    )
  ).flatMap((s) => s.docs);
  nested.forEach((d) => check(d.data()));
  const refs = [...nested.map((d) => d.ref), ref];
  while (refs.length) {
    const batch = writeBatch(store);
    refs.splice(0, 450).forEach((r) => batch.delete(r));
    await batch.commit();
  }
}
