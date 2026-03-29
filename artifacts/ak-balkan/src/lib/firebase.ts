import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, signInAnonymously, onAuthStateChanged } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId:     import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.error("Firebase-Konfiguration fehlt! Bitte VITE_FIREBASE_* Umgebungsvariablen setzen.");
}

export { firebaseConfig };
export const app  = initializeApp(firebaseConfig);
export const db   = getFirestore(app);
export const auth = getAuth(app);

// Analytics nur aktivieren wenn unterstützt (z.B. nicht in SSR / blockiert)
try {
  isSupported().then((yes) => { if (yes) getAnalytics(app); });
} catch (_) {
  // Analytics nicht verfügbar — kein Problem
}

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
