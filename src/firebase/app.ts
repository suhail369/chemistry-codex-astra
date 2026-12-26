import { initializeApp } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  reauthenticateWithPopup,
} from "firebase/auth";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  connectFirestoreEmulator,
} from "firebase/firestore";
import { failed, refresh } from "../strings/en";
const env = import.meta.env;
const app = initializeApp(
  import.meta.env.DEV
    ? { projectId: "demo-town", apiKey: "demo-town", authDomain: "localhost" }
    : {
        projectId: env.VITE_FIREBASE_PROJECT_ID,
        apiKey: env.VITE_FIREBASE_API_KEY,
        authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
        appId: env.VITE_FIREBASE_APP_ID,
      },
);
export const auth = getAuth(app);
export const db = initializeFirestore(
  app,
  typeof indexedDB === "undefined"
    ? {}
    : {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      },
);
if (import.meta.env.DEV) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}
export const login = () => signInWithPopup(auth, new GoogleAuthProvider());
export const currentAdult = () => ({
  uid: auth.currentUser?.uid,
  email: auth.currentUser?.email?.toLowerCase(),
});
export async function confirmAdult() {
  if (!auth.currentUser) throw Error("Sign in again");
  await reauthenticateWithPopup(auth.currentUser, new GoogleAuthProvider());
}
export const logout = () => signOut(auth);
export const watchUser = (cb: (id: string | null) => void) =>
  onAuthStateChanged(auth, (u) => cb(u?.uid ?? null));
export function report(e: unknown) {
  if (typeof window !== "undefined")
    window.dispatchEvent(
      new CustomEvent("town-error", {
        detail: e instanceof Error && e.message === refresh ? refresh : failed,
      }),
    );
}
export function check(data: Record<string, unknown>) {
  if (data.schemaVersion !== 1) throw Error(refresh);
  return data;
}
