import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { doc, getDoc, addDoc, collection, serverTimestamp, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { QRCodeSVG } from "qrcode.react";
import { dispatchSos } from "@/lib/dispatch";

interface UserData {
  firstName: string;
  lastName: string;
  memberID: string;
  licensePlate: string;
  package: string;
  status: string;
  email?: string;
}

const DEMO_USER: UserData = {
  firstName: "Marko",
  lastName: "Petrović",
  memberID: "AMK-2024-0001",
  licensePlate: "BG 123-AB",
  package: "Premium",
  status: "zugang_aktiv",
  email: "marko@example.com",
};

const PANNE_TYPES = [
  { key: "reifen",    icon: "🔧", label: "Reifenpanne",          sub: "Plattfuß / Reifen kaputt",         vehicle: "Servicewagen" },
  { key: "tank",      icon: "⛽", label: "Leerer Tank",           sub: "Benzin / Diesel leer",             vehicle: "Servicewagen" },
  { key: "akku",      icon: "🔋", label: "Leerer Akku (E-Auto)", sub: "Elektrofahrzeug — Akku entleert",  vehicle: "Servicewagen" },
  { key: "motor",     icon: "🔩", label: "Motorschaden",          sub: "Motor springt nicht an / Defekt", vehicle: "Abschleppwagen" },
  { key: "unfall",    icon: "🚨", label: "Unfall",                sub: "Kollision / Fahrzeug nicht fahrbar", vehicle: "Abschleppwagen + Polizei" },
  { key: "schloss",   icon: "🔑", label: "Ausgesperrt",           sub: "Schlüssel im Auto eingeschlossen", vehicle: "Servicewagen" },
  { key: "getriebe",  icon: "⚙️", label: "Getriebe / Antrieb",   sub: "Getriebe, Kupplung, Antriebswelle", vehicle: "Abschleppwagen" },
  { key: "sonstiges", icon: "❓", label: "Sonstiges",             sub: "Andere Panne oder Problem",        vehicle: "Wird eingeschätzt" },
];

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function Profil() {
  const [, navigate] = useLocation();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [sosSent, setSosSent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [showPanneMenu, setShowPanneMenu] = useState(false);
  const [selectedPanne, setSelectedPanne] = useState<typeof PANNE_TYPES[0] | null>(null);
  const [sending, setSending] = useState(false);
  const [showQR, setShowQR] = useState(false);

  // Live tracking state
  const [currentSosId, setCurrentSosId] = useState<string | null>(null);
  const [memberLat, setMemberLat] = useState<number | null>(null);
  const [memberLng, setMemberLng] = useState<number | null>(null);
  const [driverLat, setDriverLat] = useState<number | null>(null);
  const [driverLng, setDriverLng] = useState<number | null>(null);
  const [sosStatus, setSosStatus] = useState<string>("novo");
  const [driverName, setDriverName] = useState<string | null>(null);

  useEffect(() => {
    const userId = localStorage.getItem("currentUser");
    if (!userId) {
      setIsDemo(true);
      setUserData(DEMO_USER);
      setLoading(false);
      return;
    }
    (async () => {
      const snap = await getDoc(doc(db, "users", userId));
      if (snap.exists()) setUserData(snap.data() as UserData);
      setLoading(false);
    })();
  }, [navigate]);

  // Live driver tracking listener
  useEffect(() => {
    if (!currentSosId || isDemo) return;
    const unsub = onSnapshot(doc(db, "sos_calls", currentSosId), (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      if (d.driverLat) setDriverLat(d.driverLat);
      if (d.driverLng) setDriverLng(d.driverLng);
      if (d.status) setSosStatus(d.status);
      if (d.assignedDriver) setDriverName(d.assignedDriver);
    });
    return () => unsub();
  }, [currentSosId, isDemo]);

  const handleSOSClick = () => {
    if (!userData || userData.status !== "zugang_aktiv") { alert("Vaš nalog nije aktiviran."); return; }
    setShowPanneMenu(true);
  };

  const handleSendSOS = async (panne: typeof PANNE_TYPES[0]) => {
    setSelectedPanne(panne);
    setSending(true);

    if (isDemo) {
      setTimeout(() => { setSending(false); setSosSent(true); setShowPanneMenu(false); }, 1200);
      return;
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setMemberLat(lat);
          setMemberLng(lng);
          const docRef = await addDoc(collection(db, "sos_calls"), {
            name: `${userData!.firstName} ${userData!.lastName}`,
            memberID: userData!.memberID,
            plate: userData!.licensePlate,
            package: userData!.package,
            panneType: panne.key,
            panneLabel: panne.label,
            requiredVehicle: panne.vehicle,
            lat,
            lng,
            status: "novo",
            timestamp: serverTimestamp(),
          });
          setCurrentSosId(docRef.id);
          // Automatische Fahrer-Zuweisung
          dispatchSos(docRef.id, lat, lng).catch(console.error);
          setSending(false);
          setSosSent(true);
          setShowPanneMenu(false);
        },
        () => { setSending(false); alert("Molimo uključite GPS!"); }
      );
    } else {
      setSending(false);
      alert("GPS nije dostupan.");
    }
  };

  const handleLogout = () => { localStorage.removeItem("currentUser"); navigate("/prijava"); };

  if (loading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ color: "var(--gold)" }}>Učitavanje...</p>
    </div>
  );

  const isActive = userData?.status === "zugang_aktiv";
  const pkgColor = userData?.package === "Premium" ? "#c5a059" : userData?.package === "Auto" ? "#4a90d9" : "#888";
  const driverDistanceKm = (driverLat && driverLng && memberLat && memberLng)
    ? haversineKm(memberLat, memberLng, driverLat, driverLng)
    : null;
  const isFinished = sosStatus === "završeno" || sosStatus === "ZAVRŠENO";

  // OSM iframe URL for driver location
  const osmUrl = driverLat && driverLng
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${driverLng - 0.05},${driverLat - 0.04},${driverLng + 0.05},${driverLat + 0.04}&layer=mapnik&marker=${driverLat},${driverLng}`
    : null;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "20px" }}>

      {isDemo && (
        <div style={{ width: "100%", maxWidth: "480px", background: "rgba(197,160,89,0.12)", border: "1px solid rgba(197,160,89,0.35)", borderRadius: "10px", padding: "10px 16px", marginBottom: "16px", fontSize: "0.8rem", color: "#c5a059", textAlign: "center" }}>
          ⚠ Demo-Ansicht — echte Daten nach dem Login sichtbar
        </div>
      )}

      {/* PANNE SELECTION OVERLAY */}
      {showPanneMenu && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(6,26,48,0.92)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: "#0d3460", border: "1px solid rgba(197,160,89,0.3)", borderRadius: "18px", width: "100%", maxWidth: "500px", overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
            <div style={{ background: "#092e54", borderBottom: "2px solid #800020", padding: "20px 24px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <h2 style={{ color: "#e63946", margin: 0, fontSize: "1rem", letterSpacing: "2px", fontFamily: "Syncopate, sans-serif" }}>⚠ SOS — PANNE</h2>
                  <p style={{ color: "rgba(255,255,255,0.5)", margin: "5px 0 0", fontSize: "0.78rem" }}>Was ist passiert? Bitte wählen Sie aus:</p>
                </div>
                <button onClick={() => setShowPanneMenu(false)} style={{ background: "rgba(255,255,255,0.08)", border: "none", color: "rgba(255,255,255,0.5)", width: "34px", height: "34px", borderRadius: "50%", cursor: "pointer", fontSize: "1.1rem", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
              </div>
            </div>
            <div style={{ padding: "16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", maxHeight: "65vh", overflowY: "auto" }}>
              {PANNE_TYPES.map((p) => (
                <button key={p.key} onClick={() => !sending && handleSendSOS(p)} disabled={sending}
                  style={{ background: selectedPanne?.key === p.key && sending ? "rgba(197,160,89,0.25)" : "rgba(255,255,255,0.05)", border: selectedPanne?.key === p.key && sending ? "2px solid #c5a059" : "1px solid rgba(255,255,255,0.12)", borderRadius: "12px", padding: "16px 12px", cursor: sending ? "not-allowed" : "pointer", textAlign: "left", color: "white" }}>
                  <div style={{ fontSize: "1.8rem", marginBottom: "8px" }}>{p.icon}</div>
                  <div style={{ fontWeight: "700", fontSize: "0.82rem", marginBottom: "4px" }}>{p.label}</div>
                  <div style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.45)", lineHeight: "1.3", marginBottom: "8px" }}>{p.sub}</div>
                  <div style={{ fontSize: "0.68rem", background: "rgba(197,160,89,0.15)", color: "#c5a059", padding: "3px 8px", borderRadius: "10px", display: "inline-block", fontWeight: "600" }}>🚗 {p.vehicle}</div>
                </button>
              ))}
            </div>
            {sending && (
              <div style={{ padding: "16px 20px", background: "rgba(230,57,70,0.1)", borderTop: "1px solid rgba(230,57,70,0.3)", textAlign: "center", color: "#e63946", fontWeight: "700", fontSize: "0.85rem", letterSpacing: "1px" }}>
                📡 GPS wird ermittelt — SOS wird gesendet...
              </div>
            )}
          </div>
        </div>
      )}

      <div className="reg-card" style={{ width: "100%", maxWidth: "480px" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "22px" }}>
          <img src="/logo.png" alt="Logo" style={{ width: "60px", marginBottom: "10px", filter: "drop-shadow(0 0 8px rgba(197,160,89,0.4))" }} />
          <h1 style={{ color: "var(--gold)", fontFamily: "Syncopate, sans-serif", fontSize: "0.85rem", letterSpacing: "3px", marginBottom: "10px" }}>PROFIL ČLANA</h1>
          <div style={{ display: "flex", justifyContent: "center", gap: "8px", flexWrap: "wrap" }}>
            <span style={{ background: isActive ? "rgba(39,174,96,0.2)" : "rgba(230,57,70,0.2)", color: isActive ? "#27ae60" : "#e63946", border: `1px solid ${isActive ? "#27ae60" : "#e63946"}`, padding: "4px 14px", borderRadius: "20px", fontSize: "0.72rem", fontWeight: "700", letterSpacing: "1px" }}>
              {isActive ? "✓ AKTIVAN ČLAN" : "⏳ ČEKA AKTIVACIJU"}
            </span>
            <span style={{ background: "rgba(197,160,89,0.15)", color: pkgColor, border: `1px solid ${pkgColor}`, padding: "4px 14px", borderRadius: "20px", fontSize: "0.72rem", fontWeight: "700", letterSpacing: "1px" }}>
              {userData?.package || "—"}
            </span>
          </div>
        </div>

        {/* Info Fields */}
        <div className="user-info-section">
          {[
            { label: "Ime i Prezime", value: userData ? `${userData.firstName} ${userData.lastName}` : "—" },
            { label: "Članski broj (ID)", value: userData?.memberID || "—" },
            { label: "Registarska oznaka", value: userData?.licensePlate || "—" },
            { label: "E-mail", value: userData?.email || "—" },
          ].map((row) => (
            <div className="info-row" key={row.label}>
              <div className="label">{row.label}</div>
              <div className="info-val">{row.value}</div>
            </div>
          ))}
        </div>

        <hr style={{ border: 0, borderTop: "1px solid rgba(197,160,89,0.2)", margin: "20px 0" }} />

        {/* QR Code Section */}
        <div style={{ marginBottom: "20px" }}>
          <button onClick={() => setShowQR(!showQR)} style={{ width: "100%", padding: "14px 16px", background: showQR ? "rgba(197,160,89,0.15)" : "rgba(197,160,89,0.07)", border: "1px solid rgba(197,160,89,0.35)", borderRadius: "12px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", color: "#c5a059", fontWeight: "700", fontSize: "0.85rem", fontFamily: "Montserrat, sans-serif", letterSpacing: "1px" }}>
            <span>🪪 MITGLIEDSAUSWEIS / ČLANSKA KARTA</span>
            <span style={{ fontSize: "0.9rem", opacity: 0.7 }}>{showQR ? "▲" : "▼"}</span>
          </button>

          {showQR && isActive && (
            <div style={{ background: "white", borderRadius: "0 0 14px 14px", border: "1px solid rgba(197,160,89,0.35)", borderTop: "none", padding: "24px 20px", textAlign: "center" }}>
              <div style={{ background: "#092e54", borderRadius: "10px", padding: "12px 16px", marginBottom: "18px", display: "flex", alignItems: "center", gap: "12px" }}>
                <img src="/logo.png" alt="Logo" style={{ width: "38px" }} />
                <div style={{ textAlign: "left" }}>
                  <div style={{ color: "#c5a059", fontSize: "0.65rem", fontWeight: "700", letterSpacing: "2px" }}>AUTO MOTO KLUB BALKAN</div>
                  <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.6rem", letterSpacing: "1px" }}>ČLANSKA KARTA</div>
                </div>
                <div style={{ marginLeft: "auto", background: "rgba(39,174,96,0.2)", border: "1px solid #27ae60", color: "#27ae60", padding: "3px 10px", borderRadius: "10px", fontSize: "0.62rem", fontWeight: "700" }}>✓ AKTIV</div>
              </div>
              <div style={{ display: "inline-block", padding: "12px", background: "white", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.12)", border: "2px solid #092e54", marginBottom: "14px" }}>
                <QRCodeSVG value={JSON.stringify({ klub: "Auto Moto Klub Balkan", id: userData?.memberID, ime: `${userData?.firstName} ${userData?.lastName}`, paket: userData?.package, status: "AKTIVAN" })} size={170} bgColor="#ffffff" fgColor="#092e54" level="M" imageSettings={{ src: "/logo.png", height: 32, width: 32, excavate: true }} />
              </div>
              <div style={{ borderTop: "1px solid #eee", paddingTop: "14px" }}>
                <div style={{ fontSize: "1rem", fontWeight: "700", color: "#092e54", marginBottom: "3px" }}>{userData?.firstName} {userData?.lastName}</div>
                <div style={{ fontSize: "0.78rem", color: "#888", marginBottom: "8px" }}>{userData?.memberID}</div>
                <div style={{ display: "inline-block", background: "#092e54", color: "#c5a059", padding: "4px 14px", borderRadius: "8px", fontSize: "0.75rem", fontWeight: "700", letterSpacing: "1px" }}>{userData?.package?.toUpperCase()} PAKET</div>
              </div>
              <p style={{ fontSize: "0.72rem", color: "#aaa", marginTop: "14px", lineHeight: "1.5" }}>Zeigen Sie diesen QR-Code beim Partner vor, um Ihren Mitgliederrabatt zu erhalten.</p>
            </div>
          )}
          {showQR && !isActive && (
            <div style={{ background: "rgba(230,57,70,0.08)", border: "1px solid rgba(230,57,70,0.3)", borderRadius: "0 0 12px 12px", padding: "20px", textAlign: "center", color: "#e63946", fontSize: "0.85rem" }}>
              ⏳ QR-Code nur für aktive Mitglieder verfügbar.
            </div>
          )}
        </div>

        {/* SOS Section */}
        <div style={{ marginBottom: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
            <h2 style={{ color: "var(--red)", fontSize: "0.95rem", letterSpacing: "1px" }}>⚠ POMOĆ NA PUTU</h2>
          </div>
          <p style={{ fontSize: "0.8rem", marginBottom: "15px", color: "rgba(255,255,255,0.6)", lineHeight: "1.5" }}>
            Klikom na dugme odaberite vrstu kvara — šaljemo pravo vozilo.
          </p>

          {!sosSent ? (
            <button className="btn-sos" onClick={handleSOSClick} disabled={!isActive}>
              ⚠ POŠALJI SOS
            </button>
          ) : (
            <div>
              {/* SOS Confirmed */}
              <div style={{ background: isFinished ? "rgba(39,174,96,0.1)" : "rgba(197,160,89,0.08)", border: `1px solid ${isFinished ? "#27ae60" : "#c5a059"}`, borderRadius: "12px", padding: "16px", textAlign: "center", marginBottom: "12px" }}>
                <div style={{ fontSize: "1.8rem", marginBottom: "6px" }}>{isFinished ? "✅" : selectedPanne?.icon || "🆘"}</div>
                <div style={{ color: isFinished ? "#27ae60" : "#c5a059", fontWeight: "700", fontSize: "0.9rem", marginBottom: "4px" }}>
                  {isFinished ? "✅ INTERVENCIJA ZAVRŠENA" : "✅ SOS POSLAT — POMOĆ DOLAZI"}
                </div>
                {selectedPanne && (
                  <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", marginBottom: "6px" }}>
                    Panne: <strong style={{ color: "white" }}>{selectedPanne.label}</strong>
                  </div>
                )}
                {!isFinished && !driverLat && (
                  <div style={{ background: "rgba(197,160,89,0.15)", color: "#c5a059", padding: "4px 12px", borderRadius: "10px", display: "inline-block", fontSize: "0.75rem", fontWeight: "600" }}>
                    ⏳ Fahrer wird zugewiesen...
                  </div>
                )}
              </div>

              {/* LIVE DRIVER TRACKING */}
              {driverLat && driverLng && !isFinished && (
                <div style={{ border: "1px solid rgba(39,174,96,0.4)", borderRadius: "14px", overflow: "hidden", marginBottom: "12px" }}>
                  {/* Tracking Header */}
                  <div style={{ background: "#27ae60", padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "white", animation: "livePulse 1.5s infinite" }} />
                      <span style={{ color: "white", fontWeight: "700", fontSize: "0.85rem", letterSpacing: "1px" }}>FAHRER LIVE IN DER NÄHE</span>
                    </div>
                    {driverDistanceKm !== null && (
                      <span style={{ color: "white", fontSize: "0.8rem", background: "rgba(255,255,255,0.2)", padding: "3px 10px", borderRadius: "12px", fontWeight: "700" }}>
                        ~{driverDistanceKm < 1 ? `${Math.round(driverDistanceKm * 1000)}m` : `${driverDistanceKm.toFixed(1)}km`}
                      </span>
                    )}
                  </div>

                  {/* Driver info */}
                  <div style={{ background: "rgba(39,174,96,0.08)", padding: "10px 16px", borderBottom: "1px solid rgba(39,174,96,0.2)" }}>
                    <div style={{ fontSize: "0.82rem", color: "rgba(255,255,255,0.8)" }}>
                      🚗 {driverName ? `Ihr Fahrer: ${driverName}` : "Ihr Pannenhilfe-Fahrer ist unterwegs"}
                      {driverDistanceKm !== null && driverDistanceKm < 1 && (
                        <span style={{ color: "#27ae60", fontWeight: "700", marginLeft: "6px" }}>— fast da!</span>
                      )}
                    </div>
                  </div>

                  {/* Live Map */}
                  {osmUrl && (
                    <div style={{ position: "relative" }}>
                      <iframe
                        key={`${driverLat.toFixed(4)}-${driverLng.toFixed(4)}`}
                        src={osmUrl}
                        width="100%"
                        height="200"
                        style={{ display: "block", border: "none" }}
                        title="Fahrer-Standort"
                      />
                      <div style={{ position: "absolute", bottom: "8px", right: "8px" }}>
                        <button
                          onClick={() => window.open(`https://www.google.com/maps?q=${driverLat},${driverLng}`, "_blank")}
                          style={{ background: "#092e54", color: "white", border: "none", borderRadius: "6px", padding: "6px 12px", cursor: "pointer", fontSize: "0.75rem", fontWeight: "700" }}
                        >
                          🗺 Google Maps
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Waiting for driver (no driver yet) */}
              {sosSent && !driverLat && !isFinished && !isDemo && (
                <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", padding: "14px", textAlign: "center" }}>
                  <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.8rem", lineHeight: 1.6 }}>
                    📡 Ihr SOS wurde empfangen. Sobald ein Fahrer den Auftrag annimmt, sehen Sie seinen Standort hier live auf der Karte.
                  </div>
                </div>
              )}
            </div>
          )}

          {!isActive && (
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.75rem", textAlign: "center", marginTop: "8px" }}>
              SOS dostupan samo za aktivne članove.
            </p>
          )}
        </div>

        {/* Partner Benefits Link */}
        <div style={{ background: "rgba(197,160,89,0.08)", border: "1px solid rgba(197,160,89,0.2)", borderRadius: "10px", padding: "14px 16px", marginBottom: "16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: "0.78rem", color: "var(--gold)", fontWeight: "700", marginBottom: "3px" }}>🎁 PARTNERSKE POGODNOSTI</div>
            <div style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.5)" }}>GRAWE, Werkstätten, Ersatzteile...</div>
          </div>
          <button onClick={() => navigate("/")} style={{ background: "rgba(197,160,89,0.15)", border: "1px solid rgba(197,160,89,0.4)", color: "var(--gold)", padding: "7px 14px", borderRadius: "8px", cursor: "pointer", fontSize: "0.78rem", fontWeight: "600" }}>
            Pogledaj →
          </button>
        </div>

        <button onClick={handleLogout} className="btn-back">🚪 Odjavi se / Logout</button>
      </div>

      <style>{`
        @keyframes livePulse {
          0%,100%{opacity:1;transform:scale(1)}
          50%{opacity:0.4;transform:scale(1.6)}
        }
      `}</style>
    </div>
  );
}
