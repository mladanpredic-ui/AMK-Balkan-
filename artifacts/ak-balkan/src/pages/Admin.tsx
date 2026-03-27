import { useState, useEffect } from "react";
import { collection, onSnapshot, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "firebase/auth";
import { db, auth } from "@/lib/firebase";

interface Member {
  id: string;
  memberID: string;
  firstName: string;
  lastName: string;
  email: string;
  package: string;
  status: string;
}

export default function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [tab, setTab] = useState("users");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setLoggedIn(!!user);
      if (user) loadUsers();
    });
    return () => unsub();
  }, []);

  const loadUsers = () => {
    onSnapshot(collection(db, "users"), (snap) => {
      const list: Member[] = [];
      snap.forEach((d) => {
        const u = d.data();
        list.push({
          id: d.id,
          memberID: u.memberID || "",
          firstName: u.firstName || "",
          lastName: u.lastName || "",
          email: u.email || "",
          package: u.package || "",
          status: u.status || "",
        });
      });
      setMembers(list);
    });
  };

  const handleLogin = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Greška pri prijavi";
      alert("Greška: " + msg);
    }
  };

  const activateUser = async (id: string) => {
    if (confirm("Aktiviraj?")) {
      await updateDoc(doc(db, "users", id), { status: "zugang_aktiv" });
    }
  };

  const deleteUser = async (id: string) => {
    if (confirm("Obrisati?")) {
      await deleteDoc(doc(db, "users", id));
    }
  };

  if (!loggedIn) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ background: "white", padding: "30px", borderRadius: "8px", width: "320px", textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.3)" }}>
          <h2 style={{ color: "#092e54", marginBottom: "20px" }}>AKB Admin Login</h2>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ width: "100%", padding: "12px", marginBottom: "10px", border: "1px solid #ddd", borderRadius: "4px" }}
          />
          <input
            type="password"
            placeholder="Passwort"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            style={{ width: "100%", padding: "12px", marginBottom: "15px", border: "1px solid #ddd", borderRadius: "4px" }}
          />
          <button
            onClick={handleLogin}
            style={{ width: "100%", padding: "12px", background: "#27ae60", color: "white", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}
          >
            Prijavi se
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "sans-serif" }}>
      <div style={{ width: "240px", background: "#092e54", color: "white", padding: "20px", position: "fixed", height: "100vh" }}>
        <h2 style={{ color: "#c5a059", marginBottom: "5px", fontSize: "0.9rem", letterSpacing: "1px" }}>AUTO MOTO KLUB BALKAN</h2>
        <p style={{ fontSize: "12px", opacity: 0.7, marginBottom: "20px" }}>Founder Dashboard</p>
        <hr style={{ opacity: 0.1, marginBottom: "20px" }} />
        <div
          onClick={() => setTab("users")}
          style={{ padding: "12px", cursor: "pointer", borderBottom: "1px solid rgba(255,255,255,0.1)", background: tab === "users" ? "rgba(255,255,255,0.05)" : "transparent" }}
        >
          👥 Članovi (Kunden)
        </div>
        <div
          onClick={() => signOut(auth)}
          style={{ padding: "12px", cursor: "pointer", marginTop: "40px", color: "#c5a059", fontWeight: "bold" }}
        >
          🚪 Odjavi se
        </div>
      </div>

      <div style={{ marginLeft: "260px", padding: "30px", width: "100%", background: "#f0f2f5" }}>
        <div style={{ background: "white", padding: "20px", borderRadius: "8px", boxShadow: "0 2px 10px rgba(0,0,0,0.1)" }}>
          <h2 style={{ color: "#092e54", marginBottom: "15px" }}>Upravljanje članovima</h2>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["ID", "Ime", "Email", "Paket", "Status", "Akcija"].map((h) => (
                  <th key={h} style={{ padding: "12px", borderBottom: "2px solid #eee", textAlign: "left", fontSize: "14px", color: "#092e54" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {members.map((u) => {
                const isActive = u.status === "zugang_aktiv";
                return (
                  <tr key={u.id}>
                    <td style={{ padding: "12px", borderBottom: "1px solid #eee", fontWeight: "bold" }}>{u.memberID}</td>
                    <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>{u.firstName} {u.lastName}</td>
                    <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>{u.email}</td>
                    <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>{u.package}</td>
                    <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>
                      <span style={{
                        padding: "4px 8px", borderRadius: "4px", fontSize: "11px", fontWeight: "bold",
                        background: isActive ? "#d4edda" : "#fff3cd",
                        color: isActive ? "#155724" : "#856404"
                      }}>
                        {isActive ? "AKTIVAN" : "ČEKA"}
                      </span>
                    </td>
                    <td style={{ padding: "12px", borderBottom: "1px solid #eee", display: "flex", gap: "6px" }}>
                      {!isActive && (
                        <button
                          onClick={() => activateUser(u.id)}
                          style={{ padding: "6px 12px", background: "#27ae60", color: "white", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}
                        >
                          Aktiviraj
                        </button>
                      )}
                      <button
                        onClick={() => deleteUser(u.id)}
                        style={{ padding: "6px 12px", background: "#a52a2a", color: "white", border: "none", borderRadius: "4px", fontWeight: "bold", cursor: "pointer" }}
                      >
                        X
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {members.length === 0 && (
            <p style={{ textAlign: "center", color: "#888", marginTop: "20px" }}>Nema članova.</p>
          )}
        </div>
      </div>
    </div>
  );
}
