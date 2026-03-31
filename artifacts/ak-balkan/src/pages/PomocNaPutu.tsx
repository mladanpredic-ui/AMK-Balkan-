import { useState, useEffect, useRef } from "react";
import { useSearch, useLocation } from "wouter";
import {
  doc, onSnapshot, updateDoc, getDoc,
  collection, query, where, getDocs, serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { reassignSos } from "@/lib/dispatch";

// ─────────────────────────────────────────────────────────────────────────────
// Typen
// ─────────────────────────────────────────────────────────────────────────────
interface SosData {
  name: string;
  phone?: string;
  plate?: string;
  status?: string;
  lat?: number;
  lng?: number;
  assignedDriver?: string;
  memberID?: string;
  package?: string;
  panneLabel?: string;
  driverDistanceKm?: number;
}

interface DriverData {
  firstName?: string;
  lastName?: string;
  memberID?: string;
  isAvailable?: boolean;
  pendingCallId?: string | null;
  pendingCallSince?: { toMillis: () => number } | null;
  timeoutMinutes?: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Hilfsfunktionen
// ─────────────────────────────────────────────────────────────────────────────
function fmtCountdown(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Komponente
// ─────────────────────────────────────────────────────────────────────────────
export default function PomocNaPutu() {
  const search    = useSearch();
  const [, navigate] = useLocation();
  const params    = new URLSearchParams(search);
  const callId    = params.get("id") ?? "";
  const driverId  = params.get("driver") ?? "";

  // ── Modes ───────────────────────────────────────────────────────────────
  const isLogin   = !driverId;           // Kein Fahrer-Parameter → Login anzeigen
  const isHome    = !!driverId && !callId; // Fahrer-Dashboard (ohne aktiven Auftrag)
  const isJob     = !!driverId && !!callId; // Aktiver Auftrag

  // ── Login State ─────────────────────────────────────────────────────────
  const [loginId, setLoginId] = useState("");
  const [loginPw, setLoginPw] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // ── Driver Home State ────────────────────────────────────────────────────
  const [driverData, setDriverData]       = useState<DriverData | null>(null);
  const [isOnline, setIsOnline]           = useState(false);
  const [driverPos, setDriverPos]         = useState<{ lat: number; lng: number } | null>(null);
  const [incomingCall, setIncomingCall]   = useState<{ callId: string; data: SosData } | null>(null);
  const [countdown, setCountdown]         = useState(0);
  const [accepting, setAccepting]         = useState(false);
  const [declining, setDeclining]         = useState(false);
  const watchRef = useRef<number | null>(null);

  // ── Active Job State ─────────────────────────────────────────────────────
  const [jobData, setJobData]       = useState<SosData | null>(null);
  const [jobError, setJobError]     = useState("");
  const [jobDone, setJobDone]       = useState(false);
  const [sharingLoc, setSharingLoc] = useState(false);
  const jobWatchRef = useRef<number | null>(null);

  // ════════════════════════════════════════════════════════════════════════
  // DRIVER HOME — Echtzeit-Listener auf eigenes User-Dokument
  // ════════════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!isHome) return;
    const unsub = onSnapshot(doc(db, "users", driverId), async (snap) => {
      if (!snap.exists()) return;
      const d = snap.data() as DriverData;
      setDriverData(d);
      setIsOnline(!!d.isAvailable);

      if (d.pendingCallId) {
        // Auftrags-Details laden
        const callSnap = await getDoc(doc(db, "sos_calls", d.pendingCallId));
        if (callSnap.exists()) {
          setIncomingCall({ callId: d.pendingCallId, data: callSnap.data() as SosData });
        }
        // Verbleibende Zeit berechnen
        if (d.pendingCallSince) {
          const elapsed  = Date.now() - d.pendingCallSince.toMillis();
          const totalMs  = (d.timeoutMinutes ?? 5) * 60_000;
          setCountdown(Math.max(0, totalMs - elapsed));
        }
      } else {
        setIncomingCall(null);
        setCountdown(0);
      }
    });
    return () => unsub();
  }, [driverId, isHome]);

  // Countdown-Timer (1s Tick)
  useEffect(() => {
    if (!incomingCall) return;
    const iv = setInterval(() => {
      setCountdown(prev => {
        const next = prev - 1000;
        if (next <= 0) {
          // Timeout abgelaufen → automatisch weiterleiten
          clearInterval(iv);
          reassignSos(incomingCall.callId).catch(console.error);
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [incomingCall]);

  // ════════════════════════════════════════════════════════════════════════
  // DRIVER HOME — Online/Offline toggle mit GPS
  // ════════════════════════════════════════════════════════════════════════
  const goOnline = () => {
    if (!navigator.geolocation) { alert("GPS nicht verfügbar."); return; }
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      setDriverPos({ lat, lng });
      setIsOnline(true);
      await updateDoc(doc(db, "users", driverId), {
        isAvailable: true,
        driverLat: lat,
        driverLng: lng,
        driverLastSeen: serverTimestamp(),
      });
      // Kontinuierliche Standort-Aktualisierung alle 60s
      watchRef.current = window.setInterval(async () => {
        navigator.geolocation.getCurrentPosition(async (p) => {
          setDriverPos({ lat: p.coords.latitude, lng: p.coords.longitude });
          await updateDoc(doc(db, "users", driverId), {
            driverLat: p.coords.latitude,
            driverLng: p.coords.longitude,
            driverLastSeen: serverTimestamp(),
          });
        });
      }, 60_000);
    }, () => alert("GPS-Fehler — bitte Standort freigeben."));
  };

  const goOffline = async () => {
    if (watchRef.current) clearInterval(watchRef.current);
    setIsOnline(false);
    setDriverPos(null);
    await updateDoc(doc(db, "users", driverId), {
      isAvailable: false,
      driverLat: null,
      driverLng: null,
    });
  };

  useEffect(() => () => { if (watchRef.current) clearInterval(watchRef.current); }, []);

  // ════════════════════════════════════════════════════════════════════════
  // INCOMING JOB — Annehmen / Ablehnen
  // ════════════════════════════════════════════════════════════════════════
  const acceptJob = async () => {
    if (!incomingCall) return;
    setAccepting(true);
    await updateDoc(doc(db, "sos_calls", incomingCall.callId), {
      status: "ACCEPTED",
      acceptedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, "users", driverId), {
      pendingCallId: null,
      pendingCallSince: null,
    });
    navigate(`/pomocnaputu?id=${incomingCall.callId}&driver=${driverId}`);
  };

  const declineJob = async () => {
    if (!incomingCall) return;
    setDeclining(true);
    await updateDoc(doc(db, "users", driverId), {
      pendingCallId: null,
      pendingCallSince: null,
    });
    await reassignSos(incomingCall.callId);
    setDeclining(false);
    setIncomingCall(null);
  };

  // ════════════════════════════════════════════════════════════════════════
  // LOGIN
  // ════════════════════════════════════════════════════════════════════════
  const handleLogin = async () => {
    setLoginErr("");
    if (!loginId.trim() || !loginPw.trim()) {
      setLoginErr("Bitte ID und Passwort eingeben.");
      return;
    }
    setLoginLoading(true);
    try {
      const q = query(
        collection(db, "users"),
        where("memberID",  "==", loginId.trim()),
        where("password",  "==", loginPw.trim()),
        where("role",      "==", "driver"),
      );
      const snap = await getDocs(q);
      if (snap.empty) {
        setLoginErr("Fahrer-ID oder Passwort falsch.");
        setLoginLoading(false);
        return;
      }
      navigate(`/pomocnaputu?driver=${snap.docs[0]!.id}`);
    } catch {
      setLoginErr("Verbindungsfehler. Bitte erneut versuchen.");
      setLoginLoading(false);
    }
  };

  // ════════════════════════════════════════════════════════════════════════
  // ACTIVE JOB — Echtzeit-Listener auf sos_calls
  // ════════════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!isJob) return;
    const unsub = onSnapshot(doc(db, "sos_calls", callId), (snap) => {
      if (!snap.exists()) { setJobError("Nalog nije pronađen."); return; }
      const d = snap.data() as SosData;
      if (d.assignedDriver && d.assignedDriver !== driverId) {
        setJobError("Ovaj nalog je preuzeo drugi vozač."); return;
      }
      setJobData(d);
    });
    return () => unsub();
  }, [callId, driverId, isJob]);

  const startJobLocShare = () => {
    if (!navigator.geolocation) { alert("GPS nije dostupan."); return; }
    setSharingLoc(true);
    jobWatchRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        await updateDoc(doc(db, "sos_calls", callId), {
          driverLat: pos.coords.latitude,
          driverLng: pos.coords.longitude,
          driverLastSeen: serverTimestamp(),
          assignedDriver: driverId,
          status: "U TOKU",
        });
      },
      () => { setSharingLoc(false); },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );
  };

  const stopJobLocShare = () => {
    if (jobWatchRef.current !== null) navigator.geolocation.clearWatch(jobWatchRef.current);
    setSharingLoc(false);
  };

  useEffect(() => () => {
    if (jobWatchRef.current !== null) navigator.geolocation.clearWatch(jobWatchRef.current);
  }, []);

  const markDone = async () => {
    if (!confirm("Potvrdi završetak intervencije?")) return;
    stopJobLocShare();
    await updateDoc(doc(db, "sos_calls", callId), {
      status: "završeno",
      completedBy: driverId,
      finishedAt: serverTimestamp(),
      driverLat: null,
      driverLng: null,
    });
    // Fahrer wieder frei schalten
    await updateDoc(doc(db, "users", driverId), { isAvailable: true });
    setJobDone(true);
  };

  // ════════════════════════════════════════════════════════════════════════
  // RENDER
  // ════════════════════════════════════════════════════════════════════════

  const Header = ({ sub }: { sub: string }) => (
    <div style={{ background: "#092e54", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "3px solid #c5a059" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <img src="/logo.png" alt="Logo" style={{ width: "40px", filter: "drop-shadow(0 0 6px rgba(197,160,89,0.5))" }} />
        <div>
          <div style={{ color: "#c5a059", fontWeight: 700, fontSize: "0.75rem", letterSpacing: "2px" }}>AUTO MOTO KLUB BALKAN</div>
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.7rem", letterSpacing: "1px" }}>{sub}</div>
        </div>
      </div>
    </div>
  );

  // ── LOGIN ────────────────────────────────────────────────────────────────
  if (isLogin) {
    return (
      <div style={{ fontFamily: "'Montserrat', sans-serif", background: "#f0f2f5", minHeight: "100vh" }}>
        <Header sub="FAHRER-LOGIN" />
        <div style={{ maxWidth: 400, margin: "60px auto", padding: "0 20px" }}>
          <div style={{ background: "white", borderRadius: 16, boxShadow: "0 4px 24px rgba(0,0,0,0.1)", overflow: "hidden" }}>
            <div style={{ background: "#092e54", padding: "24px 28px", textAlign: "center" }}>
              <div style={{ fontSize: "2.5rem" }}>🚐</div>
              <div style={{ color: "#c5a059", fontWeight: 700, fontSize: "1.1rem", letterSpacing: "2px", marginTop: 8 }}>VOZAČ PORTAL</div>
              <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.8rem", marginTop: 4 }}>Fahrer-Zugang</div>
            </div>
            <div style={{ padding: "28px" }}>
              {loginErr && (
                <div style={{ background: "#f8d7da", border: "1px solid #f5c6cb", borderRadius: 8, padding: "10px 14px", color: "#721c24", fontSize: "0.85rem", marginBottom: 18 }}>
                  ❌ {loginErr}
                </div>
              )}
              <label style={{ display: "block", fontSize: "0.8rem", color: "#555", fontWeight: 600, marginBottom: 6 }}>FAHRER-ID (Mitgliedsnummer)</label>
              <input
                value={loginId}
                onChange={e => setLoginId(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleLogin()}
                placeholder="AMK-XXXX-XXXX"
                style={{ width: "100%", padding: "12px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: "0.95rem", marginBottom: 16, boxSizing: "border-box" }}
              />
              <label style={{ display: "block", fontSize: "0.8rem", color: "#555", fontWeight: 600, marginBottom: 6 }}>PASSWORT</label>
              <input
                type="password"
                value={loginPw}
                onChange={e => setLoginPw(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleLogin()}
                placeholder="••••••••"
                style={{ width: "100%", padding: "12px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: "0.95rem", marginBottom: 22, boxSizing: "border-box" }}
              />
              <button
                onClick={handleLogin}
                disabled={loginLoading}
                style={{ width: "100%", padding: "15px", background: loginLoading ? "#aaa" : "#092e54", color: "white", border: "none", borderRadius: 10, fontWeight: 700, fontSize: "1rem", letterSpacing: "1px", cursor: loginLoading ? "not-allowed" : "pointer" }}
              >
                {loginLoading ? "..." : "EINLOGGEN"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── DRIVER HOME ──────────────────────────────────────────────────────────
  if (isHome) {
    const driverName = driverData?.firstName
      ? `${driverData.firstName} ${driverData.lastName ?? ""}`.trim()
      : driverData?.memberID ?? driverId;

    return (
      <div style={{ fontFamily: "'Montserrat', sans-serif", background: "#f0f2f5", minHeight: "100vh" }}>
        <Header sub="FAHRER-DASHBOARD" />

        {/* Online/Offline Status */}
        <div style={{ margin: "20px 16px" }}>
          <div style={{
            background: isOnline ? "#27ae60" : "#092e54",
            borderRadius: 14, padding: "20px 22px",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            boxShadow: isOnline ? "0 4px 20px rgba(39,174,96,0.35)" : "0 4px 20px rgba(9,46,84,0.35)",
            transition: "all 0.3s",
          }}>
            <div>
              <div style={{ color: "white", fontWeight: 700, fontSize: "1rem", letterSpacing: "1px" }}>
                {isOnline ? "🟢 ONLINE — BEREIT" : "🔴 OFFLINE"}
              </div>
              <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.8rem", marginTop: 4 }}>
                Fahrer: <strong style={{ color: "white" }}>{driverName}</strong>
              </div>
              {driverPos && (
                <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.75rem", marginTop: 2 }}>
                  📍 {driverPos.lat.toFixed(4)}, {driverPos.lng.toFixed(4)}
                </div>
              )}
            </div>
            <button
              onClick={isOnline ? goOffline : goOnline}
              style={{
                padding: "10px 18px", borderRadius: 10, border: "2px solid rgba(255,255,255,0.6)",
                background: "transparent", color: "white", fontWeight: 700, fontSize: "0.85rem",
                cursor: "pointer", letterSpacing: "1px",
              }}
            >
              {isOnline ? "OFFLINE" : "ONLINE GEHEN"}
            </button>
          </div>
        </div>

        {/* Eingehender Auftrag */}
        {incomingCall && (
          <div style={{
            margin: "0 16px 20px", borderRadius: 14, overflow: "hidden",
            boxShadow: "0 6px 30px rgba(230,57,70,0.4)",
            animation: "pulse-border 1.5s ease-in-out infinite",
          }}>
            {/* Alert-Header mit Countdown */}
            <div style={{ background: "#e63946", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ color: "white", fontWeight: 800, fontSize: "1rem", letterSpacing: "1px" }}>⚠️ NEUER AUFTRAG</div>
                <div style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.78rem", marginTop: 2 }}>
                  Reagieren innerhalb von:
                </div>
              </div>
              <div style={{
                background: countdown < 60000 ? "#fff" : "rgba(255,255,255,0.2)",
                borderRadius: 10, padding: "8px 14px",
                color: countdown < 60000 ? "#e63946" : "white",
                fontWeight: 800, fontSize: "1.5rem", fontFamily: "monospace",
                minWidth: 80, textAlign: "center",
                transition: "all 0.3s",
              }}>
                {fmtCountdown(countdown)}
              </div>
            </div>

            {/* Auftrags-Details */}
            <div style={{ background: "white", padding: "18px 20px" }}>
              {[
                { label: "Mitglied", value: incomingCall.data.name },
                { label: "Mitgliedsnummer", value: incomingCall.data.memberID ?? "—" },
                { label: "Paket", value: incomingCall.data.package ?? "—" },
                { label: "Panne", value: incomingCall.data.panneLabel ?? "—" },
                { label: "Kennzeichen", value: incomingCall.data.plate ?? "—" },
                { label: "Entfernung", value: incomingCall.data.driverDistanceKm != null ? `${incomingCall.data.driverDistanceKm} km` : "—" },
              ].map(r => (
                <div key={r.label} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f5f5f5" }}>
                  <span style={{ color: "#888", fontSize: "0.82rem" }}>{r.label}</span>
                  <span style={{ fontWeight: 600, fontSize: "0.88rem" }}>{r.value}</span>
                </div>
              ))}

              {incomingCall.data.lat && incomingCall.data.lng && (
                <a
                  href={`https://www.google.com/maps?q=${incomingCall.data.lat},${incomingCall.data.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: "block", marginTop: 14, textAlign: "center", color: "#092e54", fontSize: "0.85rem", fontWeight: 600, textDecoration: "none" }}
                >
                  🗺 Auf Google Maps öffnen
                </a>
              )}
            </div>

            {/* Annehmen / Ablehnen */}
            <div style={{ background: "white", padding: "14px 20px 20px", display: "flex", gap: 12 }}>
              <button
                onClick={acceptJob}
                disabled={accepting}
                style={{ flex: 1, padding: "16px", background: "#27ae60", color: "white", border: "none", borderRadius: 10, fontWeight: 800, fontSize: "1rem", letterSpacing: "1px", cursor: accepting ? "not-allowed" : "pointer", boxShadow: "0 4px 15px rgba(39,174,96,0.35)" }}
              >
                {accepting ? "..." : "✅ ANNEHMEN"}
              </button>
              <button
                onClick={declineJob}
                disabled={declining}
                style={{ flex: 1, padding: "16px", background: "white", color: "#e63946", border: "2px solid #e63946", borderRadius: 10, fontWeight: 700, fontSize: "0.95rem", cursor: declining ? "not-allowed" : "pointer" }}
              >
                {declining ? "..." : "✖ ABLEHNEN"}
              </button>
            </div>
          </div>
        )}

        {/* Warte-Zustand wenn online aber kein Auftrag */}
        {isOnline && !incomingCall && (
          <div style={{ margin: "0 16px", background: "white", borderRadius: 14, padding: "30px 20px", textAlign: "center", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>🔔</div>
            <div style={{ fontWeight: 700, color: "#092e54", fontSize: "0.95rem", letterSpacing: "1px" }}>WARTE AUF AUFTRAG</div>
            <div style={{ color: "#888", fontSize: "0.82rem", marginTop: 8 }}>
              Sobald ein SOS-Ruf in deiner Nähe eingeht, wirst du automatisch benachrichtigt.
            </div>
          </div>
        )}

        {/* Hinweis wenn offline */}
        {!isOnline && !incomingCall && (
          <div style={{ margin: "0 16px", background: "white", borderRadius: 14, padding: "30px 20px", textAlign: "center", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>💤</div>
            <div style={{ fontWeight: 700, color: "#555", fontSize: "0.95rem" }}>AKTUELL OFFLINE</div>
            <div style={{ color: "#aaa", fontSize: "0.82rem", marginTop: 8 }}>
              Gehe Online um Aufträge zu empfangen.
            </div>
          </div>
        )}

        <style>{`
          @keyframes pulse-border {
            0%, 100% { box-shadow: 0 6px 30px rgba(230,57,70,0.4); }
            50% { box-shadow: 0 6px 40px rgba(230,57,70,0.75); }
          }
        `}</style>
      </div>
    );
  }

  // ── ACTIVE JOB ───────────────────────────────────────────────────────────
  const statusColor = jobData?.status === "ZAVRŠENO" || jobDone
    ? "#27ae60" : jobData?.status === "U TOKU" ? "#c5a059" : "#e63946";

  return (
    <div style={{ fontFamily: "'Montserrat', sans-serif", background: "#f0f2f5", minHeight: "100vh" }}>
      <Header sub="VOZAČ NALOG" />

      {jobError && (
        <div style={{ margin: "20px", padding: "20px", background: "#f8d7da", border: "1px solid #f5c6cb", borderRadius: 10, color: "#721c24", textAlign: "center", fontWeight: 600 }}>
          ❌ {jobError}
        </div>
      )}

      {jobData && (
        <>
          <div style={{ background: statusColor, color: "#092e54", padding: "12px 20px", fontWeight: 700, textAlign: "center", textTransform: "uppercase", letterSpacing: "2px", fontSize: "0.9rem" }}>
            STATUS: {jobData.status || "PRIMLJENO"}
          </div>

          {/* Standort-Sharing */}
          <div style={{ background: "white", margin: "16px", borderRadius: 14, boxShadow: "0 4px 16px rgba(0,0,0,0.08)", overflow: "hidden" }}>
            <div style={{ background: sharingLoc ? "#27ae60" : "#092e54", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", transition: "background 0.3s" }}>
              <h3 style={{ color: sharingLoc ? "white" : "#c5a059", margin: 0, fontSize: "0.85rem", letterSpacing: "1px" }}>
                {sharingLoc ? "📡 STANDORT WIRD GETEILT" : "📍 STANDORT TEILEN"}
              </h3>
              {sharingLoc && (
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: "white", animation: "pulse 1.5s infinite" }} />
                  <span style={{ color: "white", fontSize: "0.75rem" }}>LIVE</span>
                </div>
              )}
            </div>
            <div style={{ padding: "18px 20px" }}>
              {!sharingLoc ? (
                <button onClick={startJobLocShare} style={{ width: "100%", padding: "16px", borderRadius: 10, background: "#092e54", color: "white", border: "none", cursor: "pointer", fontWeight: 700, fontSize: "1rem", letterSpacing: "1px" }}>
                  📡 STANDORT AKTIVIEREN
                </button>
              ) : (
                <button onClick={stopJobLocShare} style={{ width: "100%", padding: "12px", borderRadius: 8, background: "#fff3cd", color: "#856404", border: "1px solid #ffc107", cursor: "pointer", fontWeight: 600, fontSize: "0.85rem" }}>
                  Standort-Sharing stoppen
                </button>
              )}
            </div>
          </div>

          {/* Mitglieds-Info */}
          <div style={{ background: "white", margin: "16px", borderRadius: 14, boxShadow: "0 4px 16px rgba(0,0,0,0.08)", overflow: "hidden" }}>
            <div style={{ background: "#092e54", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h3 style={{ color: "#c5a059", margin: 0, fontSize: "0.85rem", letterSpacing: "1px" }}>👤 PODACI O ČLANU</h3>
              {jobData.package && (
                <span style={{ background: "rgba(197,160,89,0.2)", color: "#c5a059", border: "1px solid rgba(197,160,89,0.4)", padding: "3px 10px", borderRadius: 12, fontSize: "0.75rem", fontWeight: 700 }}>
                  {jobData.package}
                </span>
              )}
            </div>
            <div style={{ padding: "6px 0" }}>
              {[
                { label: "Ime i Prezime", value: jobData.name },
                { label: "Članski broj", value: jobData.memberID ?? "—" },
                { label: "Telefon", value: jobData.phone ?? "/" },
                { label: "Vozilo / Tablice", value: jobData.plate ?? "/" },
                { label: "Vrsta kvara", value: jobData.panneLabel ?? "/" },
              ].map(row => (
                <div key={row.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 20px", borderBottom: "1px solid #f5f5f5" }}>
                  <span style={{ color: "#888", fontSize: "0.85rem" }}>{row.label}</span>
                  <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Standort-Karte */}
          {jobData.lat && jobData.lng && (
            <div style={{ background: "white", margin: "16px", borderRadius: 14, boxShadow: "0 4px 16px rgba(0,0,0,0.08)", overflow: "hidden" }}>
              <div style={{ background: "#092e54", padding: "14px 20px" }}>
                <h3 style={{ color: "#c5a059", margin: 0, fontSize: "0.85rem", letterSpacing: "1px" }}>📍 LOKACIJA KVARA</h3>
              </div>
              <div style={{ padding: 20 }}>
                <p style={{ fontSize: "0.85rem", color: "#555", marginBottom: 14 }}>
                  GPS: <strong>{jobData.lat.toFixed(4)}, {jobData.lng.toFixed(4)}</strong>
                </p>
                <button
                  onClick={() => window.open(`https://www.google.com/maps?q=${jobData.lat},${jobData.lng}`, "_blank")}
                  style={{ display: "block", width: "100%", padding: "16px", borderRadius: 10, background: "#092e54", color: "white", border: "none", cursor: "pointer", fontWeight: 700, fontSize: "1rem", letterSpacing: "1px" }}
                >
                  🗺 OTVORI NAVIGACIJU
                </button>
              </div>
            </div>
          )}

          {/* Aktions-Buttons */}
          <div style={{ margin: "16px", display: "flex", flexDirection: "column", gap: 12 }}>
            {jobData.phone && (
              <a href={`tel:${jobData.phone}`} style={{ display: "block", width: "100%", padding: "18px", borderRadius: 12, background: "#27ae60", color: "white", cursor: "pointer", fontWeight: 700, fontSize: "1.05rem", letterSpacing: "1px", boxShadow: "0 4px 15px rgba(39,174,96,0.3)", textAlign: "center", textDecoration: "none", boxSizing: "border-box" }}>
                📞 POZOVI ČLANA
              </a>
            )}
            <button
              onClick={markDone}
              disabled={jobDone || jobData.status === "ZAVRŠENO"}
              style={{ width: "100%", padding: "18px", borderRadius: 12, background: jobDone || jobData.status === "ZAVRŠENO" ? "#aaa" : "#800020", color: "white", border: "none", cursor: jobDone || jobData.status === "ZAVRŠENO" ? "not-allowed" : "pointer", fontWeight: 700, fontSize: "1.05rem", letterSpacing: "1px", boxShadow: jobDone ? "none" : "0 4px 15px rgba(128,0,32,0.3)" }}
            >
              {jobDone || jobData.status === "ZAVRŠENO" ? "✓ INTERVENCIJA ZAVRŠENA" : "OZNAČI KAO ZAVRŠENO"}
            </button>
          </div>

          <div style={{ height: 30 }} />
        </>
      )}

      <style>{`@keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(1.4)} }`}</style>
    </div>
  );
}
