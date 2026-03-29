import { useState, useEffect } from "react";
import { collection, query, where, getDocs, onSnapshot } from "firebase/firestore";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "firebase/auth";
import { db, auth } from "@/lib/firebase";

interface Agent {
  id: string;
  name: string;
  email: string;
  phone: string;
  region: string;
  commissionRate: number;
  totalSales: number;
  totalCommission: number;
  status: string;
  salesId?: string;
}

interface Member {
  id: string;
  firstName: string;
  lastName: string;
  package: string;
  finalPrice: number;
  status: string;
  createdAt?: { seconds: number };
  agentSalesId?: string;
}

export default function Agenten() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [user, setUser] = useState<{ uid: string; email: string | null } | null>(null);
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (u && !u.isAnonymous) {
        setUser({ uid: u.uid, email: u.email });
      } else {
        setUser(null);
        setAgent(null);
        setMembers([]);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user?.email) return;
    setLoading(true);

    const fetchAgent = async () => {
      try {
        const q = query(collection(db, "agents"), where("email", "==", user.email));
        const snap = await getDocs(q);
        if (!snap.empty) {
          const d = snap.docs[0];
          const a = d.data();
          setAgent({
            id: d.id,
            name: a.name || "",
            email: a.email || "",
            phone: a.phone || "",
            region: a.region || "",
            commissionRate: a.commissionRate || 10,
            totalSales: a.totalSales || 0,
            totalCommission: a.totalCommission || 0,
            status: a.status || "aktiv",
            salesId: a.salesId || "",
          });
        } else {
          setAgent(null);
        }
      } catch {
        setAgent(null);
      } finally {
        setLoading(false);
      }
    };

    fetchAgent();

    // Load referred members (by agentSalesId — set on registration via ?agent=SALESID)
    // We fetch after agent is loaded; use agentSalesId stored on user records
    // Members loaded after agent is available (see second useEffect below)
    return () => {};
  }, [user]);

  // Load members by salesId once agent is fetched
  useEffect(() => {
    if (!agent?.salesId) return;
    const mq = query(collection(db, "users"), where("agentSalesId", "==", agent.salesId));
    const unsub = onSnapshot(mq, (snap) => {
      const list: Member[] = [];
      snap.forEach((d) => {
        const u = d.data();
        list.push({
          id: d.id,
          firstName: u.firstName || "",
          lastName: u.lastName || "",
          package: u.package || "",
          finalPrice: u.finalPrice || 0,
          status: u.status || "",
          createdAt: u.createdAt,
          agentSalesId: u.agentSalesId || "",
        });
      });
      setMembers(list);
    });
    return () => unsub();
  }, [agent?.salesId]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch {
      setLoginError("E-Mail oder Passwort falsch.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => signOut(auth);

  // ── LOGIN SCREEN ──
  if (!user) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
        <div style={{ background: "rgba(10,26,42,0.92)", border: "1px solid rgba(197,160,89,0.35)", borderRadius: 14, padding: "44px 40px", width: "100%", maxWidth: 400 }}>
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ fontSize: "2.5rem", marginBottom: 10 }}>👔</div>
            <h1 style={{ color: "var(--gold)", fontFamily: "'Cinzel Decorative', serif", fontSize: "1rem", letterSpacing: 2, margin: "0 0 6px" }}>
              VERTRIEBSNETZ
            </h1>
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.8rem", margin: 0 }}>
              Auto Moto Klub Balkan · Agenten-Portal
            </p>
          </div>

          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{ color: "#aaa", fontSize: "0.78rem", display: "block", marginBottom: 5 }}>E-Mail</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="ihre@email.com"
                style={{ width: "100%", background: "#0e1a2e", color: "#fff", border: "1px solid #2a3a55", borderRadius: 7, padding: "10px 12px", fontSize: "0.9rem", boxSizing: "border-box" }}
              />
            </div>
            <div>
              <label style={{ color: "#aaa", fontSize: "0.78rem", display: "block", marginBottom: 5 }}>Passwort</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                style={{ width: "100%", background: "#0e1a2e", color: "#fff", border: "1px solid #2a3a55", borderRadius: 7, padding: "10px 12px", fontSize: "0.9rem", boxSizing: "border-box" }}
              />
            </div>
            {loginError && (
              <p style={{ color: "#e74c3c", fontSize: "0.82rem", margin: "4px 0 0", textAlign: "center" }}>{loginError}</p>
            )}
            <button
              type="submit"
              disabled={loggingIn}
              style={{ background: "var(--gold)", color: "#0a1a2a", border: "none", borderRadius: 7, padding: "12px", fontWeight: 700, fontSize: "0.9rem", cursor: "pointer", marginTop: 6, letterSpacing: 1 }}
            >
              {loggingIn ? "Anmelden..." : "ANMELDEN"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 24, fontSize: "0.75rem", color: "rgba(255,255,255,0.25)" }}>
            Zugangsdaten erhalten Sie von Ihrem Administrator.
          </p>
        </div>
      </div>
    );
  }

  // ── LOADING ──
  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "var(--gold)" }}>Lade Agentendaten...</p>
      </div>
    );
  }

  // ── KEIN AGENT GEFUNDEN ──
  if (!agent) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
        <p style={{ color: "#e74c3c", fontSize: "1rem" }}>⚠️ Kein Agenten-Konto für {user.email} gefunden.</p>
        <p style={{ color: "#aaa", fontSize: "0.85rem" }}>Bitte wenden Sie sich an den Administrator.</p>
        <button onClick={handleLogout} style={{ background: "transparent", border: "1px solid #888", color: "#aaa", borderRadius: 6, padding: "8px 20px", cursor: "pointer" }}>
          Abmelden
        </button>
      </div>
    );
  }

  // ── DASHBOARD ──
  const activeSales = members.filter(m => m.status === "zugang_aktiv").length;
  const estimatedCommission = members.reduce((s, m) => s + ((m.finalPrice || 0) * agent.commissionRate / 100), 0);

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 20px 60px" }}>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.75rem", margin: "0 0 4px", letterSpacing: 2 }}>AGENTEN-PORTAL</p>
          <h1 style={{ color: "var(--gold)", fontFamily: "'Cinzel Decorative', serif", fontSize: "1.1rem", letterSpacing: 2, margin: 0 }}>
            {agent.name}
          </h1>
          <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.8rem", margin: "4px 0 0" }}>
            Region: <strong style={{ color: "#fff" }}>{agent.region || "—"}</strong>
            &nbsp;·&nbsp; Provision: <strong style={{ color: "var(--gold)" }}>{agent.commissionRate}%</strong>
            &nbsp;·&nbsp; Status: <span style={{ color: agent.status === "aktiv" ? "#27ae60" : "#aaa", fontWeight: 700 }}>{agent.status}</span>
          </p>
        </div>
        <button
          onClick={handleLogout}
          style={{ background: "transparent", border: "1px solid rgba(197,160,89,0.4)", color: "#aaa", borderRadius: 7, padding: "8px 16px", cursor: "pointer", fontSize: "0.8rem" }}
        >
          Abmelden
        </button>
      </div>

      {/* Empfehlungslink */}
      {agent.salesId && (
        <div style={{ background: "rgba(197,160,89,0.08)", border: "1px solid rgba(197,160,89,0.35)", borderRadius: 12, padding: "18px 20px", marginBottom: 24 }}>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.7rem", letterSpacing: 2, margin: "0 0 10px", fontWeight: 600 }}>IHRE SALES-ID & EMPFEHLUNGSLINK</p>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div style={{ background: "rgba(197,160,89,0.15)", border: "1px solid rgba(197,160,89,0.5)", borderRadius: 8, padding: "8px 16px", fontFamily: "monospace", fontWeight: 800, color: "var(--gold)", fontSize: "1.1rem", letterSpacing: 2 }}>
              {agent.salesId}
            </div>
            <div style={{ flex: 1, minWidth: 200, background: "#0a1a2a", border: "1px solid #1e3050", borderRadius: 8, padding: "8px 14px", fontFamily: "monospace", fontSize: "0.78rem", color: "#7aacdc", overflowX: "auto", whiteSpace: "nowrap" }}>
              {`${window.location.origin}/registracija?agent=${agent.salesId}`}
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(`${window.location.origin}/registracija?agent=${agent.salesId}`);
                setLinkCopied(true);
                setTimeout(() => setLinkCopied(false), 2000);
              }}
              style={{ background: linkCopied ? "#27ae60" : "var(--gold)", color: "#0a1a2a", border: "none", borderRadius: 8, padding: "9px 18px", fontWeight: 700, fontSize: "0.8rem", cursor: "pointer", letterSpacing: 0.5, whiteSpace: "nowrap", transition: "background 0.2s" }}
            >
              {linkCopied ? "✓ Kopiert!" : "📋 Link kopieren"}
            </button>
          </div>
          <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.72rem", margin: "10px 0 0" }}>
            Teilen Sie diesen Link mit potenziellen Mitgliedern — Neuzugänge werden automatisch Ihrem Konto zugeordnet.
          </p>
        </div>
      )}

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 28 }}>
        {[
          { icon: "📋", label: "Geworbene Mitglieder", value: members.length, color: "#092e54" },
          { icon: "✅", label: "Aktive Mitglieder", value: activeSales, color: "#27ae60" },
          { icon: "💰", label: "Provision (geschätzt)", value: `${estimatedCommission.toFixed(0)} RSD`, color: "#c5a059" },
        ].map(s => (
          <div key={s.label} style={{ background: "rgba(255,255,255,0.04)", border: `1px solid rgba(197,160,89,0.2)`, borderTop: `3px solid ${s.color}`, borderRadius: 10, padding: "18px 16px", textAlign: "center" }}>
            <div style={{ fontSize: "1.6rem", marginBottom: 6 }}>{s.icon}</div>
            <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "#fff", marginBottom: 4 }}>{s.value}</div>
            <div style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.4)", letterSpacing: 1 }}>{s.label.toUpperCase()}</div>
          </div>
        ))}
      </div>

      {/* Members table */}
      <div style={{ background: "rgba(10,26,42,0.7)", border: "1px solid rgba(197,160,89,0.2)", borderRadius: 12, overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(197,160,89,0.15)" }}>
          <h3 style={{ color: "var(--gold)", margin: 0, fontSize: "0.9rem", letterSpacing: 1 }}>
            📋 Geworbene Mitglieder
          </h3>
        </div>

        {members.length === 0 ? (
          <div style={{ padding: "50px 20px", textAlign: "center", color: "rgba(255,255,255,0.3)" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>👥</div>
            <p style={{ margin: 0, fontSize: "0.85rem" }}>Noch keine geworbenen Mitglieder erfasst.</p>
            <p style={{ margin: "8px 0 0", fontSize: "0.75rem", opacity: 0.6 }}>Teilen Sie Ihren Empfehlungslink — neue Registrierungen werden automatisch zugeordnet.</p>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(197,160,89,0.1)" }}>
                {["Name", "Paket", "Betrag", "Provision", "Status"].map(h => (
                  <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: "0.72rem", color: "rgba(255,255,255,0.4)", letterSpacing: 2, fontWeight: 600 }}>
                    {h.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                  <td style={{ padding: "11px 14px", color: "#fff", fontWeight: 600, fontSize: "0.85rem" }}>
                    {m.firstName} {m.lastName}
                  </td>
                  <td style={{ padding: "11px 14px" }}>
                    <span style={{ background: m.package === "Premium" ? "#c5a059" : m.package === "Auto" ? "#092e54" : "#2a2a3a", color: "#fff", padding: "3px 10px", borderRadius: 4, fontSize: "0.75rem", fontWeight: 700 }}>
                      {m.package || "—"}
                    </span>
                  </td>
                  <td style={{ padding: "11px 14px", color: "#ccc", fontSize: "0.84rem" }}>
                    {m.finalPrice ? `${m.finalPrice.toFixed(0)} RSD` : "—"}
                  </td>
                  <td style={{ padding: "11px 14px", color: "var(--gold)", fontWeight: 700, fontSize: "0.84rem" }}>
                    {m.finalPrice ? `${(m.finalPrice * agent.commissionRate / 100).toFixed(0)} RSD` : "—"}
                  </td>
                  <td style={{ padding: "11px 14px" }}>
                    <span style={{
                      background: m.status === "zugang_aktiv" ? "rgba(39,174,96,0.15)" : "rgba(255,255,255,0.05)",
                      color: m.status === "zugang_aktiv" ? "#27ae60" : "#888",
                      padding: "3px 10px", borderRadius: 4, fontSize: "0.75rem", fontWeight: 700
                    }}>
                      {m.status === "zugang_aktiv" ? "Aktiv" : m.status || "—"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Contact */}
      <div style={{ marginTop: 24, padding: "16px 20px", background: "rgba(197,160,89,0.06)", border: "1px solid rgba(197,160,89,0.15)", borderRadius: 10, display: "flex", gap: 12, alignItems: "center" }}>
        <span style={{ fontSize: "1.3rem" }}>📞</span>
        <div>
          <p style={{ margin: 0, color: "rgba(255,255,255,0.5)", fontSize: "0.72rem", letterSpacing: 1 }}>KONTAKT ADMINISTRATOR</p>
          <p style={{ margin: "2px 0 0", color: "#ccc", fontSize: "0.83rem" }}>
            Bei Fragen zu Provisionen oder Mitgliederdaten wenden Sie sich an: <strong style={{ color: "var(--gold)" }}>info@akbalkan.rs</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
