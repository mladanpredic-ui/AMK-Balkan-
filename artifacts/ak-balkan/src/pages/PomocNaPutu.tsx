import { useState, useEffect } from "react";
import { useSearch } from "wouter";
import { doc, onSnapshot, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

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
}

const DEMO_DATA: SosData = {
  name: "Marko Petrović",
  phone: "+381 64 123 4567",
  plate: "BG 123-AB",
  status: "U TOKU",
  lat: 44.8176,
  lng: 20.4633,
  memberID: "AMK-2024-0001",
  package: "Premium",
  assignedDriver: "Vozač Demo",
};

export default function PomocNaPutu() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const callId = params.get("id") || "";
  const driverId = params.get("driver") || "";
  const isDemo = !callId;

  const [data, setData] = useState<SosData | null>(isDemo ? DEMO_DATA : null);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (isDemo) return;

    const unsub = onSnapshot(doc(db, "sos_calls", callId), (snap) => {
      if (!snap.exists()) {
        setError("Nalog nije pronađen.");
        return;
      }
      const d = snap.data() as SosData;
      if (d.assignedDriver && d.assignedDriver !== driverId) {
        setError("Ovaj nalog je preuzeo drugi vozač.");
        return;
      }
      setData(d);
    });
    return () => unsub();
  }, [callId, driverId, isDemo]);

  const markDone = async () => {
    if (!confirm("Potvrdi završetak intervencije?")) return;
    if (isDemo) {
      setDone(true);
      setData((prev) => prev ? { ...prev, status: "ZAVRŠENO" } : prev);
      return;
    }
    await updateDoc(doc(db, "sos_calls", callId), {
      status: "završeno",
      completedBy: driverId,
      finishedAt: serverTimestamp(),
    });
    setDone(true);
  };

  const activeDriver = isDemo ? DEMO_DATA.assignedDriver : driverId;
  const statusColor = data?.status === "ZAVRŠENO" || done ? "#27ae60" : "#c5a059";

  return (
    <div style={{ fontFamily: "'Montserrat', sans-serif", background: "#f0f2f5", minHeight: "100vh", margin: 0, padding: 0, color: "#333" }}>

      {/* Header */}
      <div style={{ background: "#092e54", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "3px solid #c5a059" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <img src="/logo.png" alt="Logo" style={{ width: "40px", filter: "drop-shadow(0 0 6px rgba(197,160,89,0.5))" }} />
          <div>
            <div style={{ color: "#c5a059", fontWeight: "700", fontSize: "0.75rem", letterSpacing: "2px" }}>AUTO MOTO KLUB BALKAN</div>
            <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.7rem", letterSpacing: "1px" }}>VOZAČ NALOG</div>
          </div>
        </div>
        <div style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(197,160,89,0.4)", color: "white", padding: "6px 14px", borderRadius: "20px", fontSize: "0.78rem" }}>
          🚗 {activeDriver}
        </div>
      </div>

      {/* Demo Banner */}
      {isDemo && (
        <div style={{ background: "#fff3cd", borderBottom: "2px solid #ffc107", padding: "10px 20px", textAlign: "center", fontSize: "0.82rem", color: "#856404", fontWeight: "600" }}>
          ⚠ Demo-Ansicht — wird mit echten Daten über URL-Parameter aufgerufen: <code style={{ background: "rgba(0,0,0,0.08)", padding: "2px 6px", borderRadius: "4px" }}>?id=XXX&amp;driver=YYY</code>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{ margin: "20px", padding: "20px", background: "#f8d7da", border: "1px solid #f5c6cb", borderRadius: "10px", color: "#721c24", textAlign: "center", fontWeight: "600" }}>
          ❌ {error}
        </div>
      )}

      {data && (
        <>
          {/* Status Bar */}
          <div style={{ background: statusColor, color: "#092e54", padding: "12px 20px", fontWeight: "700", textAlign: "center", textTransform: "uppercase", letterSpacing: "2px", fontSize: "0.9rem" }}>
            STATUS: {data.status || "PRIMLJENO"}
          </div>

          {/* Member Info Card */}
          <div style={{ background: "white", margin: "16px", borderRadius: "14px", boxShadow: "0 4px 16px rgba(0,0,0,0.08)", overflow: "hidden" }}>
            <div style={{ background: "#092e54", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h3 style={{ color: "#c5a059", margin: 0, fontSize: "0.85rem", letterSpacing: "1px" }}>👤 PODACI O ČLANU</h3>
              {data.package && (
                <span style={{ background: "rgba(197,160,89,0.2)", color: "#c5a059", border: "1px solid rgba(197,160,89,0.4)", padding: "3px 10px", borderRadius: "12px", fontSize: "0.75rem", fontWeight: "700" }}>
                  {data.package}
                </span>
              )}
            </div>
            <div style={{ padding: "6px 0" }}>
              {[
                { label: "Ime i Prezime", value: data.name },
                { label: "Članski broj", value: data.memberID || "—" },
                { label: "Telefon", value: data.phone || "/" },
                { label: "Vozilo / Tablice", value: data.plate || "/" },
              ].map((row) => (
                <div key={row.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 20px", borderBottom: "1px solid #f5f5f5" }}>
                  <span style={{ color: "#888", fontSize: "0.85rem" }}>{row.label}</span>
                  <span style={{ fontWeight: "600", fontSize: "0.9rem" }}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Location Card */}
          <div style={{ background: "white", margin: "16px", borderRadius: "14px", boxShadow: "0 4px 16px rgba(0,0,0,0.08)", overflow: "hidden" }}>
            <div style={{ background: "#092e54", padding: "14px 20px" }}>
              <h3 style={{ color: "#c5a059", margin: 0, fontSize: "0.85rem", letterSpacing: "1px" }}>📍 LOKACIJA KVARA</h3>
            </div>
            <div style={{ padding: "20px" }}>
              {data.lat && data.lng ? (
                <>
                  <p style={{ fontSize: "0.85rem", color: "#555", marginBottom: "14px" }}>
                    GPS koordinate: <strong>{data.lat.toFixed(4)}, {data.lng.toFixed(4)}</strong>
                  </p>
                  <button
                    onClick={() => window.open(`https://www.google.com/maps?q=${data.lat},${data.lng}`, "_blank")}
                    style={{ display: "block", width: "100%", padding: "16px", borderRadius: "10px", background: "#092e54", color: "white", border: "none", cursor: "pointer", fontWeight: "700", fontSize: "1rem", letterSpacing: "1px" }}
                  >
                    🗺 OTVORI NAVIGACIJU
                  </button>
                </>
              ) : (
                <p style={{ color: "#aaa", textAlign: "center", padding: "10px 0" }}>⏳ Čekam GPS podatke...</p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ margin: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
            {data.phone && (
              <button
                onClick={() => (window.location.href = "tel:" + data.phone)}
                style={{ width: "100%", padding: "18px", borderRadius: "12px", background: "#27ae60", color: "white", border: "none", cursor: "pointer", fontWeight: "700", fontSize: "1.05rem", letterSpacing: "1px", boxShadow: "0 4px 15px rgba(39,174,96,0.3)" }}
              >
                📞 POZOVI ČLANA
              </button>
            )}
            <button
              onClick={markDone}
              disabled={done || data.status === "ZAVRŠENO"}
              style={{
                width: "100%", padding: "18px", borderRadius: "12px",
                background: done || data.status === "ZAVRŠENO" ? "#aaa" : "#800020",
                color: "white", border: "none",
                cursor: done || data.status === "ZAVRŠENO" ? "not-allowed" : "pointer",
                fontWeight: "700", fontSize: "1.05rem", letterSpacing: "1px",
                boxShadow: done ? "none" : "0 4px 15px rgba(128,0,32,0.3)"
              }}
            >
              {done || data.status === "ZAVRŠENO" ? "✓ INTERVENCIJA ZAVRŠENA" : "OZNAČI KAO ZAVRŠENO"}
            </button>
          </div>

          <div style={{ height: "30px" }} />
        </>
      )}
    </div>
  );
}
