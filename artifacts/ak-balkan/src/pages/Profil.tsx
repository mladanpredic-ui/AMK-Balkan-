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
}

export default function Profil() {
  const [, navigate] = useLocation();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [sosSent, setSosSent] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = localStorage.getItem("currentUser");
    if (!userId) {
      navigate("/login");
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
        alert("Lokacija poslata! Pomoć stiže.");
      }, () => alert("Molimo uključite GPS!"));
    }
  };

  const handleLogout = () => {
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

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div className="reg-card" style={{ width: "100%", maxWidth: "480px" }}>
        <div className="header-area">
          <h1>Profil člana</h1>
          <div>
            <span
              className="status-pill"
              style={{ background: isActive ? "var(--green)" : "var(--red)" }}
            >
              {isActive ? "AKTIVAN ČLAN" : "ČEKA UPLATU / NEAKTIVAN"}
            </span>
          </div>
        </div>

        <div className="user-info-section">
          <div className="info-row">
            <div className="label">Ime i Prezime:</div>
            <div className="info-val">
              {userData ? `${userData.firstName} ${userData.lastName}` : "-"}
            </div>
          </div>
          <div className="info-row">
            <div className="label">Članski broj (ID):</div>
            <div className="info-val">{userData?.memberID || "-"}</div>
          </div>
          <div className="info-row">
            <div className="label">Registarska oznaka:</div>
            <div className="info-val">{userData?.licensePlate || "-"}</div>
          </div>
          <div className="info-row">
            <div className="label">Paket:</div>
            <div className="info-val">{userData?.package || "-"}</div>
          </div>
        </div>

        <hr style={{ border: 0, borderTop: "1px solid rgba(197, 160, 89, 0.2)", margin: "20px 0" }} />

        <div style={{ marginBottom: "20px" }}>
          <h2 style={{ color: "var(--red)", marginBottom: "10px" }}>POMOĆ NA PUTU</h2>
          <p style={{ fontSize: "12px", marginBottom: "15px", color: "rgba(255,255,255,0.7)" }}>
            Klikom na dugme šaljete Vašu tačnu lokaciju našem centru.
          </p>
          <button
            className="btn-sos"
            onClick={handleSOS}
            disabled={!isActive || sosSent}
          >
            {sosSent ? "✅ SOS POSLAT" : "⚠️ POŠALJI SOS"}
          </button>
          {sosSent && (
            <p style={{ color: "var(--green)", marginTop: "10px", fontWeight: "bold", textAlign: "center" }}>
              ✅ SOS poslat! Pomoć stiže.
            </p>
          )}
        </div>

        <button onClick={handleLogout} className="btn-back">
          Odjavi se / Logout
        </button>
      </div>
    </div>
  );
}
