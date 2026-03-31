import { initializeApp, getApps } from "firebase/app";
import {
  getFirestore, collection, query, where, getDocs,
  updateDoc, doc, serverTimestamp, getDoc, Timestamp,
} from "firebase/firestore";
import { getAuth, signInAnonymously } from "firebase/auth";
import { logger } from "./logger.js";

const firebaseConfig = {
  apiKey:            process.env["VITE_FIREBASE_API_KEY"],
  authDomain:        process.env["VITE_FIREBASE_AUTH_DOMAIN"],
  projectId:         process.env["VITE_FIREBASE_PROJECT_ID"],
  storageBucket:     process.env["VITE_FIREBASE_STORAGE_BUCKET"],
  messagingSenderId: process.env["VITE_FIREBASE_MESSAGING_SENDER_ID"],
  appId:             process.env["VITE_FIREBASE_APP_ID"],
};

const app = getApps().length === 0
  ? initializeApp(firebaseConfig, "api-server")
  : getApps()[0]!;

export const db   = getFirestore(app);
export const auth = getAuth(app);

export async function ensureAuth() {
  try {
    if (!auth.currentUser) {
      await signInAnonymously(auth);
      logger.info("Firebase: anonym angemeldet (API-Server)");
    }
  } catch (e) {
    logger.warn({ e }, "Firebase anonymous sign-in fehlgeschlagen");
  }
}

// ── Haversine-Distanz in km ──────────────────────────────────────────────────
export function haversineKm(
  lat1: number, lng1: number, lat2: number, lng2: number
): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ── Nächsten Fahrer zuweisen ────────────────────────────────────────────────
export async function dispatchSos(
  callId: string,
  sosLat: number,
  sosLng: number,
  triedDriverIds: string[] = [],
  timeoutMinutes = 5,
): Promise<string | null> {
  await ensureAuth();

  const q = query(
    collection(db, "users"),
    where("role", "==", "driver"),
    where("isAvailable", "==", true),
  );
  const snap = await getDocs(q);

  const drivers = snap.docs
    .map(d => ({ docId: d.id, ...(d.data() as Record<string, unknown>) }))
    .filter(d => !triedDriverIds.includes(d.docId))
    .filter(d => typeof d.driverLat === "number" && typeof d.driverLng === "number")
    .sort((a, b) =>
      haversineKm(sosLat, sosLng, a.driverLat as number, a.driverLng as number) -
      haversineKm(sosLat, sosLng, b.driverLat as number, b.driverLng as number)
    );

  if (drivers.length === 0) {
    await updateDoc(doc(db, "sos_calls", callId), {
      status: "NEMA_VOZACA",
      dispatchNote: "Kein verfügbarer Fahrer in der Nähe.",
    });
    logger.warn({ callId }, "SOS: kein Fahrer verfügbar");
    return null;
  }

  const nearest = drivers[0]!;
  const distKm = Math.round(
    haversineKm(sosLat, sosLng, nearest.driverLat as number, nearest.driverLng as number)
  );
  const driverName = nearest.firstName
    ? `${nearest.firstName} ${nearest.lastName ?? ""}`.trim()
    : (nearest.memberID as string) ?? nearest.docId;

  await updateDoc(doc(db, "sos_calls", callId), {
    status: "DISPATCHED",
    assignedDriverId: nearest.docId,
    assignedDriverName: driverName,
    dispatchedAt: serverTimestamp(),
    triedDriverIds,
    driverDistanceKm: distKm,
    timeoutMinutes,
  });

  await updateDoc(doc(db, "users", nearest.docId), {
    pendingCallId: callId,
    pendingCallSince: serverTimestamp(),
  });

  logger.info({ callId, driverId: nearest.docId, distKm }, "SOS dispatched");
  return nearest.docId;
}

// ── Timeout abgelaufen: zum nächsten Fahrer ─────────────────────────────────
export async function reassignSos(callId: string): Promise<void> {
  await ensureAuth();

  const callSnap = await getDoc(doc(db, "sos_calls", callId));
  if (!callSnap.exists()) return;
  const call = callSnap.data();
  if (!call) return;

  const tried: string[] = [
    ...(call["triedDriverIds"] ?? []),
    call["assignedDriverId"],
  ].filter(Boolean);

  if (call["assignedDriverId"]) {
    await updateDoc(doc(db, "users", call["assignedDriverId"] as string), {
      pendingCallId: null,
      pendingCallSince: null,
    });
  }

  logger.info({ callId, tried }, "SOS: timeout → Weiterleitung");
  await dispatchSos(callId, call["lat"] as number, call["lng"] as number, tried, call["timeoutMinutes"] ?? 5);
}

// ── Hintergrund-Watcher: alle 30s nach abgelaufenen Dispatches suchen ───────
export function startDispatchWatcher() {
  logger.info("SOS Dispatch-Watcher gestartet (Intervall: 30s)");

  setInterval(async () => {
    try {
      await ensureAuth();

      const q = query(
        collection(db, "sos_calls"),
        where("status", "==", "DISPATCHED"),
      );
      const snap = await getDocs(q);

      for (const d of snap.docs) {
        const call = d.data();
        const dispatchedAt: Timestamp | undefined = call["dispatchedAt"];
        if (!dispatchedAt) continue;

        const ageMs = Date.now() - dispatchedAt.toMillis();
        const timeoutMs = ((call["timeoutMinutes"] as number) ?? 5) * 60_000;

        if (ageMs >= timeoutMs) {
          logger.info({ callId: d.id, ageMs }, "SOS: Dispatch-Timeout → reassign");
          await reassignSos(d.id);
        }
      }
    } catch (err) {
      logger.error({ err }, "Dispatch-Watcher Fehler");
    }
  }, 30_000);
}
