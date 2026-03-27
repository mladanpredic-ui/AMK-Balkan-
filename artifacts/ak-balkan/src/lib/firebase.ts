import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, signInAnonymously, onAuthStateChanged } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCmSL8TmGrcda-Btnpn0u8mUpWLo6q_aMY",
  authDomain: "autoklub-balkan.firebaseapp.com",
  projectId: "autoklub-balkan",
  storageBucket: "autoklub-balkan.firebasestorage.app",
  messagingSenderId: "499546593125",
  appId: "1:499546593125:web:7823602797b37e8338b38c"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Automatically sign in anonymously so Firestore rules (request.auth != null) are satisfied.
// This does NOT affect the admin login — admin uses signInWithEmailAndPassword separately.
export function ensureAuth(): Promise<void> {
  return new Promise((resolve) => {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        resolve();
      } else {
        signInAnonymously(auth).then(() => resolve()).catch(() => resolve());
      }
    });
  });
}
