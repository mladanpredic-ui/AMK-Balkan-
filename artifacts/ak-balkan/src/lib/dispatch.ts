import {
  collection, query, where, getDocs, getDoc,
  updateDoc, doc, serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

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

export async function dispatchSos(
  callId: string,
  sosLat: number,
  sosLng: number,
  triedDriverIds: string[] = [],
  timeoutMinutes = 5,
): Promise<string | null> {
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
    return null;
  }

  const nearest = drivers[0];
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

  return nearest.docId;
}

export async function reassignSos(callId: string): Promise<void> {
  const callSnap = await getDoc(doc(db, "sos_calls", callId));
  if (!callSnap.exists()) return;
  const call = callSnap.data();
  if (!call) return;

  const tried: string[] = [
    ...(call.triedDriverIds ?? []),
    call.assignedDriverId,
  ].filter(Boolean);

  if (call.assignedDriverId) {
    await updateDoc(doc(db, "users", call.assignedDriverId), {
      pendingCallId: null,
      pendingCallSince: null,
    });
  }

  await dispatchSos(callId, call.lat, call.lng, tried, call.timeoutMinutes ?? 5);
}
