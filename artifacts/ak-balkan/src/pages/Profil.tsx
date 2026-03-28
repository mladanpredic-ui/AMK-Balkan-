import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { doc, getDoc, addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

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

export default function Profil() {
  const [, navigate] = useLocation();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [sosSent, setSosSent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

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
      if (snap.exists()) {
        setUserData(snap.data() as UserData);
      }
      setLoading(false);
    })();
  }, [navigate]);

  const handleSOS = () => {
    if (isDemo) {
      setSosSent(true);
      return;
    }
    if (!userData || userData.status !== "zugang_aktiv") {
      alert("Vaš nalog nije aktiviran.");
      return;
    }
    if (!confirm("Potvrdi slanje SOS poziva?")) return;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        await addDoc(collection(db, "sos_calls"), {
          name: `${userData.firstName} ${userData.lastName}`,
          memberID: userData.memberID,
          plate: userData.licensePlate,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          status: "novo",
          timestamp: serverTimestamp(),
        });
        setSosSent(true);
      }, () => alert("Molimo uključite GPS!"));
    }
  };

  const handleLogout = () => {
    if (isDemo) {
      navigate("/login");
      return;
    }
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "var(--gold)" }}>Učitavanje...</p>
      </div>
    );
  }

  const isActive = userData?.status === "zugang_aktiv";
  const pkgColor = userData?.package === "Premium" ? "#c5a059" : userData?.package === "Auto" ? "#4a90d9" : "#888";

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "20px" }}>

      {/* Demo Banner */}
      {isDemo && (
        <div style={{ width: "100%", maxWidth: "480px", background: "rgba(197,160,89,0.12)", border: "1px solid rgba(197,160,89,0.35)", borderRadius: "10px", padding: "10px 16px", marginBottom: "16px", fontSize: "0.8rem", color: "#c5a059", textAlign: "center" }}>
          ⚠ Demo-Ansicht — echte Daten nach dem Login sichtbar
        </div>
      )}

      <div className="reg-card" style={{ width: "100%", maxWidth: "480px" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "22px" }}>
          <img src="/logo.png" alt="Logo" style={{ width: "60px", marginBottom: "10px", filter: "drop-shadow(0 0 8px rgba(197,160,89,0.4))" }} />
          <h1 style={{ color: "var(--gold)", fontFamily: "Syncopate, sans-serif", fontSize: "0.85rem", letterSpacing: "3px", marginBottom: "10px" }}>
            PROFIL ČLANA
          </h1>
          <div style={{ display: "flex", justifyContent: "center", gap: "8px", flexWrap: "wrap" }}>
            <span style={{ background: isActive ? "rgba(39,174,96,0.2)" : "rgba(230,57,70,0.2)", color: isActive ? "#27ae60" : "#e63946", border: `1px solid ${isActive ? "#27ae60" : "#e63946"}`, padding: "4px 14px", borderRadius: "20px", fontSize: "0.72rem", fontWeight: "700", letterSpacing: "1px" }}>
              {isActive ? "✓ AKTIVAN ČLAN" : "⏳ ČEKA AKTIVACIJU"}
            </span>
            <span style={{ background: `rgba(197,160,89,0.15)`, color: pkgColor, border: `1px solid ${pkgColor}`, padding: "4px 14px", borderRadius: "20px", fontSize: "0.72rem", fontWeight: "700", letterSpacing: "1px" }}>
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

        {/* SOS Section */}
        <div style={{ marginBottom: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
            <h2 style={{ color: "var(--red)", fontSize: "0.95rem", letterSpacing: "1px" }}>⚠ POMOĆ NA PUTU</h2>
          </div>
          <p style={{ fontSize: "0.8rem", marginBottom: "15px", color: "rgba(255,255,255,0.6)", lineHeight: "1.5" }}>
            Klikom na dugme šaljete Vašu tačnu GPS lokaciju našem dispečerskom centru. Pomoć stiže za 30–60 min.
          </p>
          <button
            className="btn-sos"
            onClick={handleSOS}
            disabled={!isActive || sosSent}
          >
            {sosSent ? "✅ SOS POSLAT — POMOĆ DOLAZI" : "⚠ POŠALJI SOS"}
          </button>
          {sosSent && (
            <p style={{ color: "var(--green)", marginTop: "12px", fontWeight: "bold", textAlign: "center", fontSize: "0.85rem" }}>
              ✅ Lokacija primljena! Ekipa je na putu.
            </p>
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
            <div style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.5)" }}>GRAWE, KEmoimpex, Tuning...</div>
          </div>
          <button
            onClick={() => navigate("/")}
            style={{ background: "rgba(197,160,89,0.15)", border: "1px solid rgba(197,160,89,0.4)", color: "var(--gold)", padding: "7px 14px", borderRadius: "8px", cursor: "pointer", fontSize: "0.78rem", fontWeight: "600" }}
          >
            Pogledaj →
          </button>
        </div>

        <button onClick={handleLogout} className="btn-back">
          🚪 Odjavi se / Logout
        </button>
      </div>
    </div>
  );
}
