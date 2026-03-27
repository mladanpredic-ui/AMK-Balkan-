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
}

export default function PomocNaPutu() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const callId = params.get("id") || "";
  const driverId = params.get("driver") || "Nepoznat vozač";
  const [data, setData] = useState<SosData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!callId) {
      setError("Nalog nije pronađen oder fehlt ID.");
      return;
    }

    const unsub = onSnapshot(doc(db, "sos_calls", callId), (snap) => {
      if (snap.exists()) {
        const d = snap.data() as SosData;
        if (d.assignedDriver && d.assignedDriver !== driverId) {
          setError("Ovaj nalog je preuzeo drugi vozač.");
          return;
        }
        setData(d);
      }
    });
    return () => unsub();
  }, [callId, driverId]);

  const markDone = async () => {
    if (!confirm("Potvrdi završetak intervencije?")) return;
    await updateDoc(doc(db, "sos_calls", callId), {
      status: "završeno",
      completedBy: driverId,
      finishedAt: serverTimestamp(),
    });
    alert("Intervencija uspešno završena.");
  };

  if (error) {
    return <div style={{ textAlign: "center", marginTop: "50px", fontFamily: "sans-serif" }}><h2>{error}</h2></div>;
  }

  return (
    <div style={{ fontFamily: "'Segoe UI', sans-serif", background: "#f4f7f6", minHeight: "100vh", margin: 0, padding: 0, color: "#333" }}>
      <div style={{ background: "#092e54", color: "#c5a059", padding: "15px", textAlign: "center", borderBottom: "3px solid #c5a059" }}>
        <h2 style={{ margin: 0 }}>AK BALKAN</h2>
        <div style={{ background: "#061f3a", color: "white", padding: "5px 10px", borderRadius: "4px", fontSize: "0.8rem", marginTop: "5px", display: "inline-block" }}>
          Vozač: {driverId}
        </div>
      </div>

      <div style={{ background: "#c5a059", color: "#092e54", padding: "10px", fontWeight: "bold", textAlign: "center", textTransform: "uppercase" }}>
        Status: {data?.status || "PRIMLJENO"}
      </div>

      <div style={{ background: "white", margin: "15px", padding: "20px", borderRadius: "12px", boxShadow: "0 4px 15px rgba(0,0,0,0.1)" }}>
        <h3 style={{ color: "#092e54", borderBottom: "1px solid #eee", paddingBottom: "10px" }}>Podaci o Članu</h3>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #fafafa" }}>
          <span style={{ color: "#888", fontSize: "0.9rem" }}>Ime i Prezime:</span>
          <span style={{ fontWeight: "bold" }}>{data?.name || "..."}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #fafafa" }}>
          <span style={{ color: "#888", fontSize: "0.9rem" }}>Telefon:</span>
          <span style={{ fontWeight: "bold" }}>{data?.phone || "/"}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0" }}>
          <span style={{ color: "#888", fontSize: "0.9rem" }}>Vozilo / Tablice:</span>
          <span style={{ fontWeight: "bold" }}>{data?.plate || "/"}</span>
        </div>
      </div>

      <div style={{ background: "white", margin: "15px", padding: "20px", borderRadius: "12px", boxShadow: "0 4px 15px rgba(0,0,0,0.1)" }}>
        <h3 style={{ color: "#092e54" }}>Lokacija Kvara</h3>
        <p style={{ fontSize: "0.9rem", color: "#666" }}>
          {data?.lat ? "Lokacija dostupna." : "Čekam GPS podatke..."}
        </p>
        {data?.lat && data?.lng && (
          <button
            onClick={() => window.open(`https://www.google.com/maps?q=${data.lat},${data.lng}`, "_blank")}
            style={{ display: "block", width: "90%", margin: "10px auto", padding: "18px", borderRadius: "10px", background: "#092e54", color: "white", border: "none", cursor: "pointer", fontWeight: "bold", fontSize: "1.1rem" }}
          >
            📍 OTVORI NAVIGACIJU
          </button>
        )}
      </div>

      {data?.phone && (
        <div style={{ textAlign: "center" }}>
          <button
            onClick={() => (window.location.href = "tel:" + data.phone)}
            style={{ display: "block", width: "90%", margin: "20px auto", padding: "18px", borderRadius: "10px", background: "#27ae60", color: "white", border: "none", cursor: "pointer", fontWeight: "bold", fontSize: "1.1rem" }}
          >
            📞 POZOVI ČLANA
          </button>
        </div>
      )}

      <button
        onClick={markDone}
        style={{ display: "block", width: "90%", margin: "40px auto 20px", padding: "18px", borderRadius: "10px", background: "#555", color: "white", border: "none", cursor: "pointer", fontWeight: "bold", fontSize: "1.1rem" }}
      >
        OZNAČI KAO ZAVRŠENO
      </button>
    </div>
  );
}
