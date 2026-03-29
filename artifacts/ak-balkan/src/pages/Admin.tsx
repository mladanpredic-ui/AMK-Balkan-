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
  licensePlate: string;
  package: string;
  status: string;
  createdAt?: string;
}

const DEMO_MEMBERS: Member[] = [
  { id: "1", memberID: "AMK-2024-0001", firstName: "Marko", lastName: "Petrović", email: "marko@example.com", licensePlate: "BG 123-AB", package: "Premium", status: "zugang_aktiv" },
  { id: "2", memberID: "AMK-2024-0002", firstName: "Stefan", lastName: "Nikolić", email: "stefan@example.com", licensePlate: "NS 456-CD", package: "Auto", status: "pending" },
  { id: "3", memberID: "AMK-2024-0003", firstName: "Ana", lastName: "Jovanović", email: "ana@example.com", licensePlate: "NI 789-EF", package: "Moto", status: "zugang_aktiv" },
  { id: "4", memberID: "AMK-2024-0004", firstName: "Jovana", lastName: "Stojanović", email: "jovana@example.com", licensePlate: "KG 321-GH", package: "Auto", status: "pending" },
];

export default function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [tab, setTab] = useState("users");
  const [error, setError] = useState("");
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!isDemo) {
        // Only allow real (non-anonymous) users — email/password login only
        const isRealAdmin = !!user && !user.isAnonymous;
        setLoggedIn(isRealAdmin);
        if (isRealAdmin) loadUsers();
      }
    });
    return () => unsub();
  }, [isDemo]);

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
          licensePlate: u.licensePlate || "",
          package: u.package || "",
          status: u.status || "",
          createdAt: u.createdAt || "",
        });
      });
      setMembers(list);
    });
  };

  const handleLogin = async () => {
    setError("");
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (err: any) {
      const code = err?.code || "";
      if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
        setError("E-Mail oder Passwort falsch.");
      } else if (code === "auth/unauthorized-domain") {
        setError("Domain nicht autorisiert. Bitte in Firebase freischalten.");
      } else if (code === "auth/too-many-requests") {
        setError("Zu viele Versuche. Bitte kurz warten.");
      } else if (code === "auth/network-request-failed") {
        setError("Netzwerkfehler. Bitte Verbindung prüfen.");
      } else {
        setError(`Fehler: ${code || "Unbekannt"}`);
      }
      console.error("Admin login error:", code, err);
    }
  };

  const enterDemo = () => {
    setIsDemo(true);
    setMembers(DEMO_MEMBERS);
    setLoggedIn(true);
  };

  const activateUser = async (id: string) => {
    if (isDemo) {
      setMembers((prev) => prev.map((m) => m.id === id ? { ...m, status: "zugang_aktiv" } : m));
      return;
    }
    if (confirm("Aktiviraj?")) {
      await updateDoc(doc(db, "users", id), { status: "zugang_aktiv" });
    }
  };

  const deleteUser = async (id: string) => {
    if (isDemo) {
      setMembers((prev) => prev.filter((m) => m.id !== id));
      return;
    }
    if (confirm("Obrisati?")) {
      await deleteDoc(doc(db, "users", id));
    }
  };

  const handleLogout = () => {
    if (isDemo) {
      setIsDemo(false);
      setLoggedIn(false);
      setMembers([]);
      return;
    }
    signOut(auth);
  };

  const activeCount = members.filter((m) => m.status === "zugang_aktiv").length;
  const pendingCount = members.filter((m) => m.status !== "zugang_aktiv").length;

  if (!loggedIn) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: "16px" }}>
        <div style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(197,160,89,0.3)",
          padding: "40px 35px",
          borderRadius: "16px",
          width: "360px",
          textAlign: "center",
          backdropFilter: "blur(10px)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.4)"
        }}>
          <img src="/logo.png" alt="Logo" style={{ width: "70px", marginBottom: "15px", filter: "drop-shadow(0 0 10px rgba(197,160,89,0.4))" }} />
          <h2 style={{ color: "#c5a059", marginBottom: "4px", fontSize: "0.85rem", letterSpacing: "3px", fontFamily: "Syncopate, sans-serif" }}>AUTO MOTO KLUB BALKAN</h2>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.75rem", marginBottom: "28px", letterSpacing: "1px" }}>FOUNDER DASHBOARD</p>

          <input
            type="email"
            placeholder="E-Mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            style={{ width: "100%", padding: "13px 15px", marginBottom: "10px", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(197,160,89,0.3)", borderRadius: "8px", color: "white", fontFamily: "Montserrat, sans-serif", fontSize: "0.9rem", outline: "none", boxSizing: "border-box" }}
          />
          <input
            type="password"
            placeholder="Passwort"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            style={{ width: "100%", padding: "13px 15px", marginBottom: "6px", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(197,160,89,0.3)", borderRadius: "8px", color: "white", fontFamily: "Montserrat, sans-serif", fontSize: "0.9rem", outline: "none", boxSizing: "border-box" }}
          />
          {error && <p style={{ color: "#e63946", fontSize: "0.8rem", marginBottom: "10px" }}>{error}</p>}

          <button
            onClick={handleLogin}
            style={{ width: "100%", padding: "14px", background: "#c5a059", color: "#092e54", border: "none", borderRadius: "8px", fontWeight: "700", cursor: "pointer", fontFamily: "Montserrat, sans-serif", fontSize: "0.9rem", letterSpacing: "1px", marginTop: "8px", transition: "0.2s" }}
          >
            ANMELDEN
          </button>

          <div style={{ margin: "20px 0", borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "16px" }}>
            <button
              onClick={enterDemo}
              style={{ width: "100%", padding: "12px", background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.6)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "8px", cursor: "pointer", fontFamily: "Montserrat, sans-serif", fontSize: "0.8rem" }}
            >
              Demo-Ansicht (ohne Firebase)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'Montserrat', sans-serif", background: "#f0f2f5" }}>
      {/* Sidebar */}
      <div style={{ width: "250px", background: "#092e54", color: "white", padding: "25px 20px", position: "fixed", height: "100vh", display: "flex", flexDirection: "column" }}>
        <img src="/logo.png" alt="Logo" style={{ width: "55px", marginBottom: "12px", filter: "drop-shadow(0 0 8px rgba(197,160,89,0.4))" }} />
        <h2 style={{ color: "#c5a059", marginBottom: "3px", fontSize: "0.7rem", letterSpacing: "2px", fontFamily: "Syncopate, sans-serif" }}>AUTO MOTO KLUB BALKAN</h2>
        <p style={{ fontSize: "11px", opacity: 0.5, marginBottom: "25px", letterSpacing: "1px" }}>FOUNDER DASHBOARD</p>
        {isDemo && (
          <div style={{ background: "rgba(197,160,89,0.15)", border: "1px solid rgba(197,160,89,0.4)", borderRadius: "6px", padding: "8px 10px", fontSize: "11px", color: "#c5a059", marginBottom: "16px" }}>
            ⚠ Demo-Modus
          </div>
        )}
        <hr style={{ opacity: 0.1, marginBottom: "20px" }} />

        {[
          { key: "users", icon: "👥", label: "Mitglieder" },
          { key: "pending", icon: "⏳", label: "Ausstehend" },
          { key: "stats", icon: "📊", label: "Statistiken" },
        ].map((item) => (
          <div
            key={item.key}
            onClick={() => setTab(item.key)}
            style={{
              padding: "13px 15px",
              cursor: "pointer",
              borderRadius: "8px",
              marginBottom: "4px",
              background: tab === item.key ? "rgba(197,160,89,0.15)" : "transparent",
              borderLeft: tab === item.key ? "3px solid #c5a059" : "3px solid transparent",
              color: tab === item.key ? "#c5a059" : "rgba(255,255,255,0.7)",
              fontSize: "0.85rem",
              transition: "0.2s",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <span>{item.icon}</span> {item.label}
            {item.key === "pending" && pendingCount > 0 && (
              <span style={{ marginLeft: "auto", background: "#800020", color: "white", borderRadius: "10px", padding: "2px 7px", fontSize: "10px", fontWeight: "bold" }}>{pendingCount}</span>
            )}
          </div>
        ))}

        <div style={{ marginTop: "auto" }}>
          <div
            onClick={handleLogout}
            style={{ padding: "13px 15px", cursor: "pointer", color: "rgba(255,255,255,0.4)", fontSize: "0.85rem", display: "flex", gap: "10px", alignItems: "center" }}
          >
            🚪 Abmelden
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ marginLeft: "250px", padding: "30px", width: "100%" }}>

        {/* Stats Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "28px" }}>
          {[
            { label: "Gesamt", value: members.length, color: "#092e54", icon: "👥" },
            { label: "Aktiv", value: activeCount, color: "#27ae60", icon: "✅" },
            { label: "Ausstehend", value: pendingCount, color: "#800020", icon: "⏳" },
            { label: "Premium", value: members.filter((m) => m.package === "Premium").length, color: "#c5a059", icon: "⭐" },
          ].map((s) => (
            <div key={s.label} style={{ background: "white", borderRadius: "12px", padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)", borderLeft: `4px solid ${s.color}` }}>
              <div style={{ fontSize: "1.8rem", marginBottom: "4px" }}>{s.icon}</div>
              <div style={{ fontSize: "1.8rem", fontWeight: "700", color: s.color }}>{s.value}</div>
              <div style={{ fontSize: "0.8rem", color: "#888", marginTop: "2px" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Members Table */}
        <div style={{ background: "white", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
            <h2 style={{ color: "#092e54", fontSize: "1.1rem", fontWeight: "700" }}>
              {tab === "pending" ? "⏳ Ausstehende Mitglieder" : tab === "stats" ? "📊 Statistiken" : "👥 Alle Mitglieder"}
            </h2>
            <span style={{ fontSize: "0.8rem", color: "#888" }}>{members.length} Einträge</span>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f8f9fa" }}>
                {["Mitgl.-Nr.", "Name", "E-Mail", "Kennzeichen", "Paket", "Status", "Aktion"].map((h) => (
                  <th key={h} style={{ padding: "12px 14px", borderBottom: "2px solid #eee", textAlign: "left", fontSize: "0.78rem", color: "#092e54", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {members
                .filter((u) => tab === "pending" ? u.status !== "zugang_aktiv" : true)
                .map((u) => {
                  const isActive = u.status === "zugang_aktiv";
                  const pkgColor = u.package === "Premium" ? "#c5a059" : u.package === "Auto" ? "#092e54" : "#555";
                  return (
                    <tr key={u.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
                      <td style={{ padding: "13px 14px", fontWeight: "700", fontSize: "0.82rem", color: "#092e54" }}>{u.memberID}</td>
                      <td style={{ padding: "13px 14px", fontWeight: "600" }}>{u.firstName} {u.lastName}</td>
                      <td style={{ padding: "13px 14px", fontSize: "0.85rem", color: "#555" }}>{u.email}</td>
                      <td style={{ padding: "13px 14px", fontSize: "0.85rem", color: "#555" }}>{u.licensePlate || "—"}</td>
                      <td style={{ padding: "13px 14px" }}>
                        <span style={{ padding: "4px 10px", borderRadius: "4px", fontSize: "11px", fontWeight: "bold", background: pkgColor + "22", color: pkgColor }}>
                          {u.package}
                        </span>
                      </td>
                      <td style={{ padding: "13px 14px" }}>
                        <span style={{ padding: "4px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "bold", background: isActive ? "#d4edda" : "#fff3cd", color: isActive ? "#155724" : "#856404" }}>
                          {isActive ? "✓ AKTIV" : "⏳ WARTET"}
                        </span>
                      </td>
                      <td style={{ padding: "13px 14px", display: "flex", gap: "6px" }}>
                        {!isActive && (
                          <button onClick={() => activateUser(u.id)} style={{ padding: "6px 12px", background: "#27ae60", color: "white", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontSize: "12px" }}>
                            Aktivieren
                          </button>
                        )}
                        <button onClick={() => deleteUser(u.id)} style={{ padding: "6px 10px", background: "#800020", color: "white", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontSize: "12px" }}>
                          ✕
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
          {members.filter((u) => tab === "pending" ? u.status !== "zugang_aktiv" : true).length === 0 && (
            <p style={{ textAlign: "center", color: "#aaa", marginTop: "30px", fontSize: "0.9rem" }}>Keine Einträge.</p>
          )}
        </div>
      </div>
    </div>
  );
}
