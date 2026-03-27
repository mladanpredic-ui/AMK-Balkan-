import { useState, useEffect } from "react";
import { collection, onSnapshot, query, orderBy, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useLocation } from "wouter";

interface SosCall {
  id: string;
  name: string;
  memberID: string;
  plate: string;
  status: string;
}

export default function Partner() {
  const [, navigate] = useLocation();
  const [tab, setTab] = useState("sos");
  const [sosList, setSosList] = useState<SosCall[]>([]);
  const [form, setForm] = useState({ fn: "", ln: "", em: "", plate: "", pkg: "MOTO" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "sos_calls"), orderBy("timestamp", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const list: SosCall[] = [];
      snap.forEach((d) => {
        const s = d.data();
        list.push({ id: d.id, name: s.name, memberID: s.memberID, plate: s.plate, status: s.status });
      });
      setSosList(list);
    });
    return () => unsub();
  }, []);

  const processSale = async () => {
    if (!form.fn || !form.ln || !form.em || !form.plate) {
      alert("Popunite sva polja!");
      return;
    }
    setLoading(true);
    try {
      const memberID = Math.floor(100000 + Math.random() * 900000).toString();
      await addDoc(collection(db, "users"), {
        firstName: form.fn,
        lastName: form.ln,
        email: form.em,
        licensePlate: form.plate,
        package: form.pkg,
        memberID,
        status: "zugang_aktiv",
        partnerSale: true,
        soldBy: "Partner",
        createdAt: serverTimestamp(),
      });
      alert("Članstvo uspešno prodato! Članski broj: " + memberID);
      window.open(`/vertrag?fn=${form.fn}&ln=${form.ln}&lp=${form.plate}&pk=${form.pkg}&id=${memberID}`, "_blank");
      setForm({ fn: "", ln: "", em: "", plate: "", pkg: "MOTO" });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Greška";
      alert("Greška: " + msg);
    }
    setLoading(false);
  };

  return (
    <div style={{ background: "#f0f2f5", minHeight: "100vh", padding: "20px", fontFamily: "sans-serif", color: "#333" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h1 style={{ color: "#092e54" }}>Partner Dashboard</h1>
        <button onClick={() => navigate("/login")} style={{ padding: "8px 15px", background: "#555", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontWeight: "bold" }}>
          ODJAVI SE
        </button>
      </div>

      <div style={{ display: "flex", gap: "10px", marginBottom: "20px", borderBottom: "2px solid #092e54", paddingBottom: "10px" }}>
        <button
          onClick={() => setTab("sos")}
          style={{ padding: "10px 20px", border: "none", background: tab === "sos" ? "#092e54" : "#ddd", color: tab === "sos" ? "white" : "#333", cursor: "pointer", borderRadius: "5px", fontWeight: "bold" }}
        >
          🆘 AKTIVNE ASISTENCIJE
        </button>
        <button
          onClick={() => setTab("sale")}
          style={{ padding: "10px 20px", border: "none", background: tab === "sale" ? "#27ae60" : "#ddd", color: tab === "sale" ? "white" : "#333", cursor: "pointer", borderRadius: "5px", fontWeight: "bold" }}
        >
          ➕ PRODAJA ČLANSTVA
        </button>
      </div>

      {tab === "sos" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px" }}>
          {sosList.length === 0 && <p style={{ color: "#888" }}>Nema aktivnih SOS poziva.</p>}
          {sosList.map((sos) => (
            <div key={sos.id} style={{ background: "white", padding: "20px", borderRadius: "12px", boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }}>
              <p><b>Član:</b> {sos.name} | <b>ID:</b> {sos.memberID}</p>
              <p><b>Tablice:</b> {sos.plate}</p>
              <p><b>Status:</b> {sos.status}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "sale" && (
        <div style={{ maxWidth: "500px", margin: "0 auto", background: "white", padding: "25px", borderRadius: "12px", boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }}>
          <h2 style={{ color: "#092e54", textAlign: "center", marginBottom: "20px" }}>Učlani novog klijenta</h2>
          {["fn", "ln", "em", "plate"].map((field, i) => (
            <input
              key={field}
              type={field === "em" ? "email" : "text"}
              placeholder={["Ime", "Prezime", "E-mail adresa", "Registarska oznaka"][i]}
              value={(form as Record<string, string>)[field]}
              onChange={(e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))}
              style={{ width: "100%", padding: "12px", margin: "6px 0", border: "1px solid #ddd", borderRadius: "6px" }}
            />
          ))}
          <select
            value={form.pkg}
            onChange={(e) => setForm((prev) => ({ ...prev, pkg: e.target.value }))}
            style={{ width: "100%", padding: "12px", margin: "6px 0", border: "1px solid #ddd", borderRadius: "6px" }}
          >
            <option value="MOTO">MOTO (39€)</option>
            <option value="AUTO">AUTO (89€)</option>
            <option value="PREMIUM">PREMIUM (159€)</option>
          </select>
          <button
            onClick={processSale}
            disabled={loading}
            style={{ width: "100%", padding: "15px", background: "#27ae60", color: "white", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", marginTop: "15px", fontSize: "1rem" }}
          >
            {loading ? "..." : "AKTIVIRAJ ČLANSTVO ODMAH"}
          </button>
        </div>
      )}
    </div>
  );
}
