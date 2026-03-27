import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { ensureAuth } from "./lib/firebase";

// Sign in anonymously first so Firestore rules (request.auth != null) are satisfied,
// then render the app. This is invisible to the user.
ensureAuth().then(() => {
  createRoot(document.getElementById("root")!).render(<App />);
});
