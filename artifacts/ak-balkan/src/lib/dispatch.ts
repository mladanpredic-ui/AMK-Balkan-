import {
  collection, query, where, getDocs, getDoc,
  updateDoc, doc, serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// ── Haversine-Luftlinie in km ────────────────────────────────────────────────
export function haversineKm(
  lat1: number, lng1: number, lat2: number, lng2: number,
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

// ── Echte Fahrzeit via OSRM (kostenlos, kein API-Key) ───────────────────────
// Gibt { durationSec, distanceKm } zurück.
// Fallback bei Netzwerkfehler: Haversine-Schätzung mit 70 km/h.
interface RouteResult {
  durationSec: number;
  distanceKm: number;
}

async function routeByRoad(
  fromLat: number, fromLng: number,
  toLat: number,   toLng: number,
): Promise<RouteResult> {
  try {
    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${fromLng},${fromLat};${toLng},${toLat}?overview=false&timeout=5`;
    const res  = await fetch(url, { signal: AbortSignal.timeout(6_000) });
    const json = await res.json() as {
      code: string;
      routes?: { duration: number; distance: number }[];
    };
    if (json.code === "Ok" && json.routes && json.routes.length > 0) {
      return {
        durationSec: json.routes[0].duration,
        distanceKm:  Math.round(json.routes[0].distance / 1000),
      };
    }
  } catch {
    // OSRM nicht erreichbar → Schätzung
  }
  const km = haversineKm(fromLat, fromLng, toLat, toLng);
  return { durationSec: km / 70 * 3600, distanceKm: Math.round(km) };
}

// ── Fahrer-Dokument-Typ ──────────────────────────────────────────────────────
interface DriverDoc {
  docId: string;
  firstName?: string;
  lastName?: string;
  memberID?: string;
  driverLat: number;
  driverLng: number;
  rating?: number;
  [key: string]: unknown;
}

// ── Nächsten Fahrer dispatchen ───────────────────────────────────────────────
// 1. Haversine-Vorfilter (≤ 150 km)
// 2. Top-10 nach Luftlinie → echte Fahrzeit per OSRM
// 3. Sortierung nach Fahrzeit + Rating-Bonus → bester gewinnt
export async function dispatchSos(
  callId: string,
  sosLat: number,
  sosLng: number,
  triedDriverIds: string[] = [],
  timeoutMinutes = 5,
): Promise<string | null> {
  const q = query(
    collection(db, "users"),
    where("role",        "==", "driver"),
    where("isAvailable", "==", true),
  );
  const snap = await getDocs(q);

  // Haversine-Vorfilter: nur Fahrer ≤ 150 km und nicht bereits versucht
  const candidates = snap.docs
    .map(d => ({ docId: d.id, ...(d.data() as Omit<DriverDoc, "docId">) } as DriverDoc))
    .filter(d => !triedDriverIds.includes(d.docId))
    .filter(d => typeof d.driverLat === "number" && typeof d.driverLng === "number")
    .map(d => ({ ...d, airKm: haversineKm(sosLat, sosLng, d.driverLat, d.driverLng) }))
    .filter(d => d.airKm <= 150)
    .sort((a, b) => a.airKm - b.airKm)
    .slice(0, 10);

  if (candidates.length === 0) {
    await updateDoc(doc(db, "sos_calls", callId), {
      status:       "NEMA_VOZACA",
      dispatchNote: "Kein verfügbarer Fahrer in der Nähe (≤ 150 km).",
    });
    return null;
  }

  // Echte Fahrzeiten parallel abrufen
  const routed = await Promise.all(
    candidates.map(async d => {
      const route = await routeByRoad(
        d.driverLat as number, d.driverLng as number,
        sosLat, sosLng,
      );
      return { ...d, ...route };
    }),
  );

  // ── Rating-Bonus: ±1 Minute pro Stern über/unter 3 ──────────────────────
  // Effektive ETA = echte ETA − (Bewertung − 3) × 60 Sekunden
  // 5★ → 2 Min Bonus | 4★ → 1 Min | 3★ → neutral | 2★ → 1 Min Malus | 1★ → 2 Min Malus
  const withScore = routed.map(d => {
    const rating        = typeof d.rating === "number" ? d.rating as number : 3.0;
    const ratingBonus   = (rating - 3) * 60; // in Sekunden
    const effectiveEta  = d.durationSec - ratingBonus;
    return { ...d, rating, effectiveEta };
  });

  // Nach effektiver ETA sortieren (Fahrzeit + Bewertungsbonus)
  withScore.sort((a, b) => a.effectiveEta - b.effectiveEta);

  const nearest = withScore[0]!;
  const driverName = nearest.firstName
    ? `${nearest.firstName} ${nearest.lastName ?? ""}`.trim()
    : (nearest.memberID as string) ?? nearest.docId;
  const etaMin = Math.ceil(nearest.durationSec / 60);

  await updateDoc(doc(db, "sos_calls", callId), {
    status:            "DISPATCHED",
    assignedDriverId:  nearest.docId,
    assignedDriverName: driverName,
    dispatchedAt:      serverTimestamp(),
    triedDriverIds,
    driverDistanceKm:  nearest.distanceKm,
    driverAirKm:       Math.round(nearest.airKm),
    driverEtaMin:      etaMin,
    driverRating:      nearest.rating,       // Bewertung des zugewiesenen Fahrers
    timeoutMinutes,
  });

  await updateDoc(doc(db, "users", nearest.docId), {
    pendingCallId:   callId,
    pendingCallSince: serverTimestamp(),
  });

  return nearest.docId;
}

// ── Reassign: aktuellen Fahrer herausnehmen, nächsten kontaktieren ───────────
export async function reassignSos(callId: string): Promise<void> {
  const callSnap = await getDoc(doc(db, "sos_calls", callId));
  if (!callSnap.exists()) return;
  const call = callSnap.data();
  if (!call || call["status"] !== "DISPATCHED") return; // Kein Doppel-Reassign

  const tried: string[] = [
    ...(call["triedDriverIds"] ?? []),
    call["assignedDriverId"],
  ].filter(Boolean);

  if (call["assignedDriverId"]) {
    await updateDoc(doc(db, "users", call["assignedDriverId"] as string), {
      pendingCallId:   null,
      pendingCallSince: null,
    });
  }

  await dispatchSos(
    callId,
    call["lat"] as number,
    call["lng"] as number,
    tried,
    call["timeoutMinutes"] ?? 5,
  );
}
