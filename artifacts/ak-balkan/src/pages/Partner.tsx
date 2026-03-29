import { useState, useEffect } from "react";
import {
  collection, onSnapshot, query, orderBy, doc, updateDoc, serverTimestamp
} from "firebase/firestore";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "firebase/auth";
import { db, auth } from "@/lib/firebase";

interface SosCall {
  id: string;
  name: string;
  memberID: string;
  plate: string;
  phone?: string;
  status: string;
  lat?: number;
  lng?: number;
  panneLabel?: string;
  requiredVehicle?: string;
  package?: string;
  timestamp?: { seconds: number };
  assignedPartner?: string;
  assignedPartnerUid?: string;
}

export default function Partner() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [user, setUser] = useState<{ uid: string; email: string | null; displayName: string | null } | null>(null);
  const [sosList, setSosList] = useState<SosCall[]>([]);
  const [tab, setTab] = useState<"open" | "mine" | "done">("open");
  const [accepting, setAccepting] = useState<string | null>(null);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (u && !u.isAnonymous) {
        setUser({ uid: u.uid, email: u.email, displayName: u.displayName });
      } else {
        setUser(null);
      }
    });
    return () => unsub();
  }, []);

  // Load SOS calls when logged in
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "sos_calls"), orderBy("timestamp", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const list: SosCall[] = [];
      snap.forEach((d) => {
        const s = d.data();
        list.push({
          id: d.id,
          name: s.name || "—",
          memberID: s.memberID || "—",
          plate: s.plate || "—",
          phone: s.phone,
          status: s.status || "novo",
          lat: s.lat,
          lng: s.lng,
          panneLabel: s.panneLabel,
          requiredVehicle: s.requiredVehicle,
          package: s.package,
          timestamp: s.timestamp,
          assignedPartner: s.assignedPartner,
          assignedPartnerUid: s.assignedPartnerUid,
        });
      });
      setSosList(list);
    });
    return () => unsub();
  }, [user]);

  const handleLogin = async () => {
    if (!email || !password) { setLoginError("Bitte E-Mail und Passwort eingeben."); return; }
    setLoggingIn(true);
    setLoginError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      const map: Record<string, string> = {
        "auth/invalid-credential": "E-Mail oder Passwort falsch.",
        "auth/user-not-found": "Kein Konto mit dieser E-Mail gefunden.",
        "auth/wrong-password": "Falsches Passwort.",
        "auth/too-many-requests": "Zu viele Versuche. Bitte warten.",
      };
      setLoginError(map[err.code] || `Fehler: ${err.message}`);
    } finally {
      setLoggingIn(false);
    }
  };

  const acceptJob = async (sos: SosCall) => {
    if (!user) return;
    setAccepting(sos.id);
    try {
      await updateDoc(doc(db, "sos_calls", sos.id), {
        assignedPartner: user.email || user.uid,
        assignedPartnerUid: user.uid,
        status: "U TOKU",
        acceptedAt: serverTimestamp(),
      });
      window.open(`/pomocnaputu?id=${sos.id}&driver=${encodeURIComponent(user.email || user.uid)}`, "_blank");
    } catch (e) {
      alert("Fehler beim Annehmen des Auftrags.");
    }
    setAccepting(null);
  };

  const formatTime = (ts?: { seconds: number }) => {
    if (!ts) return "—";
    const d = new Date(ts.seconds * 1000);
    return d.toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  };

  const openSos = sosList.filter(s => s.status !== "završeno" && s.status !== "ZAVRŠENO" && !s.assignedPartnerUid);
  const mySos = sosList.filter(s => s.assignedPartnerUid === user?.uid && s.status !== "završeno" && s.status !== "ZAVRŠENO");
  const doneSos = sosList.filter(s => s.assignedPartnerUid === user?.uid && (s.status === "završeno" || s.status === "ZAVRŠENO"));

  const statusColor = (s: string) => s === "U TOKU" ? "#c5a059" : s === "završeno" || s === "ZAVRŠENO" ? "#27ae60" : "#e63946";

  // ── LOGIN SCREEN ──
  if (!user) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
        <div className="reg-card" style={{ width: "100%", maxWidth: "420px" }}>
          <div style={{ textAlign: "center", marginBottom: "28px" }}>
            <img src="/logo.png" alt="Logo" style={{ width: "64px", marginBottom: "12px", filter: "drop-shadow(0 0 10px rgba(197,160,89,0.5))" }} />
            <h1 style={{ color: "var(--gold)", fontFamily: "Syncopate, sans-serif", fontSize: "0.8rem", letterSpacing: "3px", margin: "0 0 6px" }}>
              DIENSTLEISTER PORTAL
            </h1>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.78rem" }}>AUTO MOTO KLUB BALKAN</p>
          </div>

          <div style={{ marginBottom: "14px" }}>
            <label style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.78rem", marginBottom: "6px", display: "block" }}>E-Mail</label>
            <input
              className="reg-input"
              type="email"
              placeholder="ihre@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            />
          </div>
          <div style={{ marginBottom: "20px" }}>
            <label style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.78rem", marginBottom: "6px", display: "block" }}>Passwort</label>
            <input
              className="reg-input"
              type="password"
              placeholder="Ihr Passwort"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            />
          </div>

          {loginError && (
            <div style={{ background: "rgba(230,57,70,0.1)", border: "1px solid rgba(230,57,70,0.4)", borderRadius: "8px", padding: "10px 14px", marginBottom: "14px", color: "#e63946", fontSize: "0.82rem" }}>
              ❌ {loginError}
            </div>
          )}

          <button
            onClick={handleLogin}
            disabled={loggingIn}
            style={{ width: "100%", padding: "16px", borderRadius: "10px", background: loggingIn ? "#555" : "var(--gold)", color: "#092e54", border: "none", cursor: loggingIn ? "not-allowed" : "pointer", fontWeight: "800", fontSize: "0.9rem", letterSpacing: "2px", fontFamily: "Syncopate, sans-serif" }}
          >
            {loggingIn ? "ANMELDEN..." : "EINLOGGEN"}
          </button>

          <p style={{ textAlign: "center", color: "rgba(255,255,255,0.3)", fontSize: "0.72rem", marginTop: "20px" }}>
            Passwort vergessen? Bitte Admin kontaktieren.
          </p>
        </div>
      </div>
    );
  }

  // ── PARTNER DASHBOARD ──
  return (
    <div style={{ fontFamily: "'Montserrat', sans-serif", background: "#f0f2f5", minHeight: "100vh" }}>

      {/* Header */}
      <div style={{ background: "#092e54", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "3px solid #c5a059", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <img src="/logo.png" alt="Logo" style={{ width: "38px" }} />
          <div>
            <div style={{ color: "#c5a059", fontWeight: "700", fontSize: "0.72rem", letterSpacing: "2px" }}>DIENSTLEISTER PORTAL</div>
            <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.68rem" }}>{user.email}</div>
          </div>
        </div>
        <button
          onClick={() => signOut(auth)}
          style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "white", padding: "7px 14px", borderRadius: "7px", cursor: "pointer", fontSize: "0.78rem" }}
        >
          🚪 Abmelden
        </button>
      </div>

      {/* Stats Bar */}
      <div style={{ background: "white", borderBottom: "1px solid #eee", padding: "12px 20px", display: "flex", gap: "20px", overflowX: "auto" }}>
        {[
          { label: "Offene Aufträge", value: openSos.length, color: "#e63946" },
          { label: "Meine Aufträge", value: mySos.length, color: "#c5a059" },
          { label: "Abgeschlossen", value: doneSos.length, color: "#27ae60" },
        ].map((s) => (
          <div key={s.label} style={{ textAlign: "center", minWidth: "90px" }}>
            <div style={{ fontSize: "1.5rem", fontWeight: "800", color: s.color }}>{s.value}</div>
            <div style={{ fontSize: "0.7rem", color: "#888" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ background: "white", borderBottom: "1px solid #eee", padding: "0 16px", display: "flex", gap: "4px" }}>
        {([
          { key: "open", label: `🆘 Offene Aufträge`, count: openSos.length },
          { key: "mine", label: `🚗 Meine Aufträge`, count: mySos.length },
          { key: "done", label: `✅ Abgeschlossen`, count: doneSos.length },
        ] as const).map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            style={{ padding: "14px 16px", border: "none", background: "transparent", cursor: "pointer", fontWeight: tab === t.key ? "700" : "500", color: tab === t.key ? "#092e54" : "#888", borderBottom: tab === t.key ? "3px solid #092e54" : "3px solid transparent", fontSize: "0.82rem", whiteSpace: "nowrap" }}>
            {t.label} {t.count > 0 && <span style={{ background: tab === t.key ? "#092e54" : "#ddd", color: tab === t.key ? "white" : "#555", borderRadius: "10px", padding: "1px 7px", fontSize: "0.7rem", marginLeft: "4px" }}>{t.count}</span>}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding: "16px", maxWidth: "800px", margin: "0 auto" }}>

        {/* Open SOS */}
        {tab === "open" && (
          <div>
            {openSos.length === 0 ? (
              <div style={{ textAlign: "center", padding: "50px 20px", color: "#aaa" }}>
                <div style={{ fontSize: "3rem", marginBottom: "10px" }}>✅</div>
                <p>Keine offenen Aufträge gerade.</p>
              </div>
            ) : openSos.map((sos) => (
              <SosCard key={sos.id} sos={sos} formatTime={formatTime} statusColor={statusColor}
                action={
                  <button
                    onClick={() => acceptJob(sos)}
                    disabled={accepting === sos.id}
                    style={{ width: "100%", padding: "14px", borderRadius: "8px", background: accepting === sos.id ? "#aaa" : "#27ae60", color: "white", border: "none", cursor: accepting === sos.id ? "not-allowed" : "pointer", fontWeight: "700", fontSize: "0.9rem", letterSpacing: "1px" }}
                  >
                    {accepting === sos.id ? "⏳ WIRD ANGENOMMEN..." : "✅ AUFTRAG ANNEHMEN"}
                  </button>
                }
              />
            ))}
          </div>
        )}

        {/* My active jobs */}
        {tab === "mine" && (
          <div>
            {mySos.length === 0 ? (
              <div style={{ textAlign: "center", padding: "50px 20px", color: "#aaa" }}>
                <div style={{ fontSize: "3rem", marginBottom: "10px" }}>🚗</div>
                <p>Du hast noch keine aktiven Aufträge.</p>
              </div>
            ) : mySos.map((sos) => (
              <SosCard key={sos.id} sos={sos} formatTime={formatTime} statusColor={statusColor}
                action={
                  <button
                    onClick={() => window.open(`/pomocnaputu?id=${sos.id}&driver=${encodeURIComponent(user.email || user.uid)}`, "_blank")}
                    style={{ width: "100%", padding: "14px", borderRadius: "8px", background: "#092e54", color: "white", border: "none", cursor: "pointer", fontWeight: "700", fontSize: "0.9rem", letterSpacing: "1px" }}
                  >
                    📡 AUFTRAG ÖFFNEN / STANDORT TEILEN
                  </button>
                }
              />
            ))}
          </div>
        )}

        {/* Done jobs */}
        {tab === "done" && (
          <div>
            {doneSos.length === 0 ? (
              <div style={{ textAlign: "center", padding: "50px 20px", color: "#aaa" }}>
                <div style={{ fontSize: "3rem", marginBottom: "10px" }}>📋</div>
                <p>Noch keine abgeschlossenen Aufträge.</p>
              </div>
            ) : doneSos.map((sos) => (
              <SosCard key={sos.id} sos={sos} formatTime={formatTime} statusColor={statusColor} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── SOS CARD COMPONENT ──
function SosCard({ sos, formatTime, statusColor, action }: {
  sos: SosCall;
  formatTime: (ts?: { seconds: number }) => string;
  statusColor: (s: string) => string;
  action?: React.ReactNode;
}) {
  const pkgColor = sos.package === "Premium" ? "#c5a059" : sos.package === "Auto" ? "#4a90d9" : "#888";

  return (
    <div style={{ background: "white", borderRadius: "14px", marginBottom: "14px", overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", borderLeft: `4px solid ${statusColor(sos.status)}` }}>
      {/* Card Header */}
      <div style={{ padding: "14px 18px", borderBottom: "1px solid #f5f5f5", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontWeight: "700", color: "#092e54", fontSize: "1rem", marginBottom: "3px" }}>{sos.name}</div>
          <div style={{ fontSize: "0.78rem", color: "#888" }}>ID: {sos.memberID} · {formatTime(sos.timestamp)}</div>
        </div>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", justifyContent: "flex-end" }}>
          <span style={{ background: statusColor(sos.status) + "20", color: statusColor(sos.status), padding: "3px 10px", borderRadius: "12px", fontSize: "0.72rem", fontWeight: "700" }}>
            {sos.status}
          </span>
          {sos.package && (
            <span style={{ background: pkgColor + "20", color: pkgColor, padding: "3px 10px", borderRadius: "12px", fontSize: "0.72rem", fontWeight: "700" }}>
              {sos.package}
            </span>
          )}
        </div>
      </div>

      {/* Details */}
      <div style={{ padding: "12px 18px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 20px" }}>
        <div>
          <div style={{ fontSize: "0.7rem", color: "#aaa", marginBottom: "2px" }}>FAHRZEUG / TABLICE</div>
          <div style={{ fontWeight: "600", fontSize: "0.85rem" }}>🚗 {sos.plate}</div>
        </div>
        {sos.panneLabel && (
          <div>
            <div style={{ fontSize: "0.7rem", color: "#aaa", marginBottom: "2px" }}>PANNENMELDUNG</div>
            <div style={{ fontWeight: "600", fontSize: "0.85rem" }}>🔧 {sos.panneLabel}</div>
          </div>
        )}
        {sos.requiredVehicle && (
          <div>
            <div style={{ fontSize: "0.7rem", color: "#aaa", marginBottom: "2px" }}>BENÖTIGTES FAHRZEUG</div>
            <div style={{ fontWeight: "600", fontSize: "0.85rem" }}>🚛 {sos.requiredVehicle}</div>
          </div>
        )}
        {sos.phone && (
          <div>
            <div style={{ fontSize: "0.7rem", color: "#aaa", marginBottom: "2px" }}>TELEFON</div>
            <a href={`tel:${sos.phone}`} style={{ fontWeight: "600", fontSize: "0.85rem", color: "#27ae60", textDecoration: "none" }}>📞 {sos.phone}</a>
          </div>
        )}
      </div>

      {/* GPS + Action */}
      <div style={{ padding: "12px 18px", borderTop: "1px solid #f5f5f5", display: "flex", flexDirection: "column", gap: "10px" }}>
        {sos.lat && sos.lng && (
          <button
            onClick={() => window.open(`https://www.google.com/maps?q=${sos.lat},${sos.lng}`, "_blank")}
            style={{ padding: "10px", borderRadius: "8px", background: "#f8f9fa", border: "1px solid #e9ecef", cursor: "pointer", fontWeight: "600", fontSize: "0.82rem", color: "#092e54" }}
          >
            🗺 Standort in Google Maps öffnen
          </button>
        )}
        {action}
      </div>
    </div>
  );
}
