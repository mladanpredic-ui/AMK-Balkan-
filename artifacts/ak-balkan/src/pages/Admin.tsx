import { useState, useEffect } from "react";
import {
  collection, onSnapshot, doc, updateDoc, deleteDoc, addDoc, serverTimestamp, setDoc, getDoc, query, where
} from "firebase/firestore";
import { DEFAULT_PARTNERS, type PartnerCard } from "@/pages/Home";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut, createUserWithEmailAndPassword, sendPasswordResetEmail, getAuth } from "firebase/auth";
import { initializeApp, getApps } from "firebase/app";
import { db, auth, firebaseConfig } from "@/lib/firebase";

function getSecondaryAuth() {
  const existing = getApps().find((a) => a.name === "partnerInvite");
  const app = existing || initializeApp(firebaseConfig, "partnerInvite");
  return getAuth(app);
}

interface Member {
  id: string;
  memberID: string;
  firstName: string;
  lastName: string;
  email: string;
  licensePlate: string;
  package: string;
  status: string;
  isGraweCustomer?: boolean;
  finalPrice?: number;
  basePrice?: number;
  createdAt?: string;
}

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
  createdAt?: string;
}

interface SosCall {
  id: string;
  name: string;
  phone?: string;
  plate?: string;
  status?: string;
  lat?: number;
  lng?: number;
  memberID?: string;
  package?: string;
  panneType?: string;
  panneLabel?: string;
  assignedDriver?: string;
  createdAt?: any;
}

interface ServicePartner {
  id: string;
  name: string;
  type: string;
  city: string;
  phone: string;
  address: string;
  coverage: string;
  status: string;
  rating?: number;       // Ø-Bewertung 0–5
  ratingCount?: number;  // Anzahl abgegebener Bewertungen
  createdAt?: string;
}

const DEMO_MEMBERS: Member[] = [
  { id: "1", memberID: "AMK-2024-0001", firstName: "Marko", lastName: "Petrović", email: "marko@example.com", licensePlate: "BG 123-AB", package: "Premium", status: "zugang_aktiv", isGraweCustomer: true, finalPrice: 143.1, basePrice: 159 },
  { id: "2", memberID: "AMK-2024-0002", firstName: "Stefan", lastName: "Nikolić", email: "stefan@example.com", licensePlate: "NS 456-CD", package: "Auto", status: "pending", isGraweCustomer: false, finalPrice: 89, basePrice: 89 },
  { id: "3", memberID: "AMK-2024-0003", firstName: "Ana", lastName: "Jovanović", email: "ana@example.com", licensePlate: "NI 789-EF", package: "Moto", status: "zugang_aktiv", isGraweCustomer: true, finalPrice: 35.1, basePrice: 39 },
];

const DEMO_AGENTS: Agent[] = [
  { id: "a1", name: "Nikola Đorđević", email: "nikola@amkb.rs", phone: "+381 60 123 456", region: "Beograd", commissionRate: 10, totalSales: 12, totalCommission: 890.4, status: "aktiv" },
  { id: "a2", name: "Milan Stojanović", email: "milan@amkb.rs", phone: "+381 62 987 654", region: "Novi Sad", commissionRate: 10, totalSales: 7, totalCommission: 519.3, status: "aktiv" },
];

const DEMO_PARTNERS: ServicePartner[] = [
  { id: "p1", name: "Auto-Hilfe Beograd", type: "Abschleppdienst", city: "Beograd", phone: "+381 11 555 0001", address: "Bulevar Oslobođenja 100", coverage: "Beograd + 50km", status: "aktiv", rating: 4.8, ratingCount: 23 },
  { id: "p2", name: "Werkstatt Petrović", type: "Werkstatt", city: "Novi Sad", phone: "+381 21 555 0002", address: "Cara Dušana 45", coverage: "Vojvodina", status: "aktiv", rating: 4.2, ratingCount: 11 },
  { id: "p3", name: "Pannenhilfe Niš", type: "Pannenhilfe", city: "Niš", phone: "+381 18 555 0003", address: "Obrenovićeva 12", coverage: "Niš + 30km", status: "aktiv", rating: 3.6, ratingCount: 7 },
];

interface Driver {
  id: string;
  firstName?: string;
  lastName?: string;
  memberID?: string;
  phone?: string;
  city?: string;
  isAvailable: boolean;
  rating?: number;
  ratingCount?: number;
  pendingCallId?: string;
  lastSeenAt?: string;
}

const DEMO_DRIVERS: Driver[] = [
  { id: "d1", firstName: "Dragan", lastName: "Milošević", memberID: "AMK-DRV-0001", phone: "+381 63 100 200", city: "Beograd", isAvailable: true,  rating: 4.9, ratingCount: 31 },
  { id: "d2", firstName: "Zoran",  lastName: "Đurić",     memberID: "AMK-DRV-0002", phone: "+381 64 300 400", city: "Novi Sad", isAvailable: false, rating: 4.1, ratingCount: 14 },
  { id: "d3", firstName: "Bojan",  lastName: "Aleksić",   memberID: "AMK-DRV-0003", phone: "+381 65 500 600", city: "Niš",      isAvailable: true,  rating: 3.7, ratingCount: 8  },
];

const SIDEBAR_ITEMS = [
  { key: "sos", icon: "🆘", label: "SOS Notrufe" },
  { key: "users", icon: "👥", label: "Mitglieder" },
  { key: "pending", icon: "⏳", label: "Ausstehend" },
  { key: "grawe", icon: "🛡️", label: "GRAWE Kunden" },
  { key: "agents", icon: "👔", label: "Vertriebsnetz" },
  { key: "drivers", icon: "🚐", label: "Fahrer" },
  { key: "partners", icon: "🔧", label: "Dienstleister" },
  { key: "partnerCards", icon: "🎁", label: "Partnervorteile" },
  { key: "stats", icon: "📊", label: "Statistiken" },
];

const PKG_COLOR: Record<string, string> = {
  Premium: "#c5a059",
  Auto: "#092e54",
  Moto: "#555",
};

const PARTNER_TYPES = ["Abschleppdienst", "Werkstatt", "Pannenhilfe", "Reifenservice", "Karosserie", "Sonstiges"];

// ── 5-Sterne-Bewertungs-Widget ────────────────────────────────────────────────
function StarRating({
  rating, count, onRate, readonly = false,
}: {
  rating?: number; count?: number; onRate?: (stars: number) => void; readonly?: boolean;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const display = hovered ?? rating ?? 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled  = display >= star;
          const half    = !filled && display >= star - 0.5;
          return (
            <span
              key={star}
              onMouseEnter={() => !readonly && setHovered(star)}
              onMouseLeave={() => !readonly && setHovered(null)}
              onClick={() => !readonly && onRate?.(star)}
              style={{
                fontSize: "1.2rem",
                cursor: readonly ? "default" : "pointer",
                color: filled || half ? "#f5a623" : "#ddd",
                textShadow: filled ? "0 0 6px rgba(245,166,35,0.5)" : "none",
                transition: "color 0.15s, transform 0.1s",
                transform: !readonly && hovered === star ? "scale(1.25)" : "scale(1)",
                display: "inline-block",
                lineHeight: 1,
              }}
              title={readonly ? undefined : `${star} Sterne`}
            >
              {filled ? "★" : half ? "½" : "☆"}
            </span>
          );
        })}
        {rating != null && (
          <span style={{ marginLeft: 6, fontSize: "0.82rem", fontWeight: 700, color: "#f5a623" }}>
            {rating.toFixed(1)}
          </span>
        )}
      </div>
      {!readonly && count != null && count > 0 && (
        <div style={{ fontSize: "0.7rem", color: "#aaa" }}>
          {count} {count === 1 ? "Bewertung" : "Bewertungen"}
        </div>
      )}
      {readonly && count != null && (
        <div style={{ fontSize: "0.7rem", color: "#aaa" }}>
          {count > 0 ? `${count} Bew.` : "Noch nicht bewertet"}
        </div>
      )}
    </div>
  );
}

export default function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [partners, setPartners] = useState<ServicePartner[]>([]);
  const [sosCalls, setSosCalls] = useState<SosCall[]>([]);
  const [tab, setTab] = useState("sos");
  const [error, setError] = useState("");
  const [isDemo, setIsDemo] = useState(false);

  // Agent form
  const [showAgentForm, setShowAgentForm] = useState(false);
  const [agentForm, setAgentForm] = useState({ name: "", email: "", phone: "", region: "", commissionRate: 10 });

  // Partner cards (Startseite)
  const [partnerCards, setPartnerCards] = useState<PartnerCard[]>(DEFAULT_PARTNERS);
  const [partnerCardsSaving, setPartnerCardsSaving] = useState(false);
  const [partnerCardsMsg, setPartnerCardsMsg] = useState<string | null>(null);

  // Partner form
  const [showPartnerForm, setShowPartnerForm] = useState(false);
  const [partnerForm, setPartnerForm] = useState({ name: "", type: "Abschleppdienst", city: "", phone: "", address: "", coverage: "", email: "" });
  const [partnerSaving, setPartnerSaving] = useState(false);
  const [partnerMsg, setPartnerMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!isDemo) {
        const isRealAdmin = !!user && !user.isAnonymous;
        setLoggedIn(isRealAdmin);
        if (isRealAdmin) {
          loadUsers();
          loadAgents();
          loadDrivers();
          loadPartners();
          loadSos();
        }
      }
    });
    return () => unsub();
  }, [isDemo]);

  useEffect(() => {
    getDoc(doc(db, "config", "partnerCards")).then((snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (Array.isArray(data.items) && data.items.length > 0) {
          setPartnerCards(data.items);
        }
      }
    }).catch(() => {});
  }, []);

  const savePartnerCards = async () => {
    setPartnerCardsSaving(true);
    setPartnerCardsMsg(null);
    try {
      await setDoc(doc(db, "config", "partnerCards"), { items: partnerCards });
      setPartnerCardsMsg("Gespeichert!");
    } catch {
      setPartnerCardsMsg("Fehler beim Speichern.");
    } finally {
      setPartnerCardsSaving(false);
      setTimeout(() => setPartnerCardsMsg(null), 3000);
    }
  };

  const updatePartnerCard = (index: number, field: keyof PartnerCard, value: string) => {
    setPartnerCards(prev => prev.map((p, i) => i === index ? { ...p, [field]: value } : p));
  };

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
          isGraweCustomer: u.isGraweCustomer || false,
          finalPrice: u.finalPrice,
          basePrice: u.basePrice,
          createdAt: u.createdAt || "",
        });
      });
      setMembers(list);
    });
  };

  const loadAgents = () => {
    onSnapshot(collection(db, "agents"), (snap) => {
      const list: Agent[] = [];
      snap.forEach((d) => {
        const a = d.data();
        list.push({
          id: d.id, name: a.name || "", email: a.email || "", phone: a.phone || "",
          region: a.region || "", commissionRate: a.commissionRate || 10,
          totalSales: a.totalSales || 0, totalCommission: a.totalCommission || 0,
          status: a.status || "aktiv", salesId: a.salesId || "",
        });
      });
      setAgents(list);
    });
  };

  const loadSos = () => {
    onSnapshot(collection(db, "sos_calls"), (snap) => {
      const list: SosCall[] = [];
      snap.forEach((d) => {
        const s = d.data();
        list.push({
          id: d.id,
          name: s.name || "",
          phone: s.phone,
          plate: s.plate,
          status: s.status || "primljeno",
          lat: s.lat,
          lng: s.lng,
          memberID: s.memberID,
          package: s.package,
          panneType: s.panneType,
          panneLabel: s.panneLabel,
          assignedDriver: s.assignedDriver,
          createdAt: s.createdAt,
        });
      });
      list.sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() || 0;
        const tb = b.createdAt?.toMillis?.() || 0;
        return tb - ta;
      });
      setSosCalls(list);
    });
  };

  const loadPartners = () => {
    onSnapshot(collection(db, "service_partners"), (snap) => {
      const list: ServicePartner[] = [];
      snap.forEach((d) => {
        const p = d.data();
        list.push({
          id: d.id, name: p.name || "", type: p.type || "", city: p.city || "",
          phone: p.phone || "", address: p.address || "", coverage: p.coverage || "",
          status: p.status || "aktiv",
          rating: typeof p.rating === "number" ? p.rating : undefined,
          ratingCount: typeof p.ratingCount === "number" ? p.ratingCount : 0,
        });
      });
      setPartners(list);
    });
  };

  const loadDrivers = () => {
    const q = query(collection(db, "users"), where("role", "==", "driver"));
    onSnapshot(q, (snap) => {
      const list: Driver[] = [];
      snap.forEach((d) => {
        const u = d.data();
        list.push({
          id: d.id,
          firstName: u.firstName || "",
          lastName:  u.lastName || "",
          memberID:  u.memberID || "",
          phone:     u.phone || "",
          city:      u.city || "",
          isAvailable:  !!u.isAvailable,
          rating:       typeof u.rating === "number" ? u.rating : undefined,
          ratingCount:  typeof u.ratingCount === "number" ? u.ratingCount : 0,
          pendingCallId: u.pendingCallId || "",
          lastSeenAt:   u.lastSeenAt?.toDate?.()?.toLocaleString("de-DE") || "",
        });
      });
      list.sort((a, b) => `${a.firstName}${a.lastName}`.localeCompare(`${b.firstName}${b.lastName}`));
      setDrivers(list);
    });
  };

  const ratePartner = async (partnerId: string, stars: number) => {
    if (isDemo) {
      setPartners(prev => prev.map(p => p.id === partnerId
        ? { ...p, rating: stars, ratingCount: (p.ratingCount || 0) + 1 }
        : p
      ));
      return;
    }
    // Admin setzt die offizielle Bewertung (kein Ø-Kalkulation, direkte Setzung)
    const current = partners.find(p => p.id === partnerId);
    await updateDoc(doc(db, "service_partners", partnerId), {
      rating: stars,
      ratingCount: (current?.ratingCount || 0) + 1,
      ratedAt: serverTimestamp(),
    });
  };

  const rateDriver = async (driverId: string, stars: number) => {
    if (isDemo) {
      setDrivers(prev => prev.map(d => d.id === driverId
        ? { ...d, rating: stars, ratingCount: (d.ratingCount || 0) + 1 }
        : d
      ));
      return;
    }
    const current = drivers.find(d => d.id === driverId);
    await updateDoc(doc(db, "users", driverId), {
      rating:      stars,
      ratingCount: (current?.ratingCount || 0) + 1,
      ratedAt:     serverTimestamp(),
    });
    // Lokalen State sofort aktualisieren
    setDrivers(prev => prev.map(d => d.id === driverId
      ? { ...d, rating: stars, ratingCount: (current?.ratingCount || 0) + 1 }
      : d
    ));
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
    }
  };

  const enterDemo = () => {
    setIsDemo(true);
    setMembers(DEMO_MEMBERS);
    setAgents(DEMO_AGENTS);
    setDrivers(DEMO_DRIVERS);
    setPartners(DEMO_PARTNERS);
    setSosCalls([
      { id: "s1", name: "Marko Petrović", phone: "+381 64 123 4567", plate: "BG 123-AB", status: "primljeno", lat: 44.8176, lng: 20.4633, memberID: "AMK-2024-0001", package: "Premium", panneLabel: "Reifenpanne" },
      { id: "s2", name: "Ana Jovanović", phone: "+381 61 987 6543", plate: "NI 789-EF", status: "završeno", lat: 43.3209, lng: 21.8954, memberID: "AMK-2024-0003", package: "Moto", panneLabel: "Leerer Tank" },
    ]);
    setLoggedIn(true);
  };

  const activateUser = async (id: string) => {
    if (isDemo) { setMembers((p) => p.map((m) => m.id === id ? { ...m, status: "zugang_aktiv" } : m)); return; }
    if (confirm("Mitglied aktivieren?")) await updateDoc(doc(db, "users", id), { status: "zugang_aktiv" });
  };

  const deleteUser = async (id: string) => {
    if (isDemo) { setMembers((p) => p.filter((m) => m.id !== id)); return; }
    if (confirm("Mitglied löschen?")) await deleteDoc(doc(db, "users", id));
  };

  const addAgent = async () => {
    if (!agentForm.name || !agentForm.email) return;
    const salesId = "AK-" + Math.floor(10000 + Math.random() * 90000).toString();
    if (isDemo) {
      setAgents((p) => [...p, { id: Date.now().toString(), ...agentForm, salesId, totalSales: 0, totalCommission: 0, status: "aktiv" }]);
    } else {
      await addDoc(collection(db, "agents"), { ...agentForm, salesId, totalSales: 0, totalCommission: 0, status: "aktiv", createdAt: serverTimestamp() });
    }
    setAgentForm({ name: "", email: "", phone: "", region: "", commissionRate: 10 });
    setShowAgentForm(false);
  };

  const deleteAgent = async (id: string) => {
    if (isDemo) { setAgents((p) => p.filter((a) => a.id !== id)); return; }
    if (confirm("Agent löschen?")) await deleteDoc(doc(db, "agents", id));
  };

  const addPartner = async () => {
    if (!partnerForm.name || !partnerForm.city) {
      setPartnerMsg({ type: "error", text: "Bitte Name und Stadt ausfüllen." });
      return;
    }
    setPartnerSaving(true);
    setPartnerMsg(null);

    if (isDemo) {
      setPartners((p) => [...p, { id: Date.now().toString(), ...partnerForm, status: "aktiv" }]);
      setPartnerForm({ name: "", type: "Abschleppdienst", city: "", phone: "", address: "", coverage: "", email: "" });
      setShowPartnerForm(false);
      setPartnerSaving(false);
      return;
    }

    try {
      let uid: string | null = null;

      // If email provided → create Firebase Auth account + send invite email
      if (partnerForm.email.trim()) {
        try {
          const secondaryAuth = getSecondaryAuth();
          const tempPassword = Math.random().toString(36).slice(-10) + "A1!";
          const cred = await createUserWithEmailAndPassword(secondaryAuth, partnerForm.email.trim(), tempPassword);
          uid = cred.user.uid;
          await sendPasswordResetEmail(secondaryAuth, partnerForm.email.trim());
          await signOut(secondaryAuth);
        } catch (authErr: any) {
          if (authErr.code === "auth/email-already-in-use") {
            setPartnerMsg({ type: "error", text: `Diese E-Mail existiert bereits in Firebase. Partner trotzdem gespeichert (ohne Login-Zugang).` });
          } else {
            throw authErr;
          }
        }
      }

      await addDoc(collection(db, "service_partners"), {
        ...partnerForm,
        email: partnerForm.email.trim(),
        uid: uid || null,
        status: "aktiv",
        inviteSent: !!uid,
        createdAt: serverTimestamp(),
      });

      setPartnerMsg({
        type: "success",
        text: uid
          ? `✅ ${partnerForm.name} gespeichert! Einladungs-E-Mail wurde an ${partnerForm.email} gesendet — Partner kann sein Passwort selbst setzen.`
          : `✅ ${partnerForm.name} gespeichert (ohne E-Mail-Zugang).`,
      });
      setPartnerForm({ name: "", type: "Abschleppdienst", city: "", phone: "", address: "", coverage: "", email: "" });
    } catch (err: any) {
      setPartnerMsg({ type: "error", text: `Fehler: ${err.message || "Unbekannter Fehler"}` });
    } finally {
      setPartnerSaving(false);
    }
  };

  const deletePartner = async (id: string) => {
    if (isDemo) { setPartners((p) => p.filter((x) => x.id !== id)); return; }
    if (confirm("Partner löschen?")) await deleteDoc(doc(db, "service_partners", id));
  };

  const handleLogout = () => {
    if (isDemo) { setIsDemo(false); setLoggedIn(false); setMembers([]); setAgents([]); setPartners([]); return; }
    signOut(auth);
  };

  const activeCount = members.filter((m) => m.status === "zugang_aktiv").length;
  const pendingCount = members.filter((m) => m.status !== "zugang_aktiv").length;
  const graweCount = members.filter((m) => m.isGraweCustomer).length;
  const openSosCount = sosCalls.filter((s) => s.status !== "završeno" && s.status !== "ZAVRŠENO").length;
  const totalRevenue = members.filter((m) => m.status === "zugang_aktiv").reduce((s, m) => s + (m.finalPrice || 0), 0);
  const totalCommission = agents.reduce((s, a) => s + a.totalCommission, 0);

  const inp: React.CSSProperties = {
    width: "100%", padding: "10px 12px", background: "#f8f9fa",
    border: "1px solid #ddd", borderRadius: "6px", fontSize: "0.85rem",
    outline: "none", boxSizing: "border-box", fontFamily: "Montserrat, sans-serif",
  };

  if (!loggedIn) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{
          background: "rgba(255,255,255,0.05)", border: "1px solid rgba(197,160,89,0.3)",
          padding: "40px 35px", borderRadius: "16px", width: "360px", textAlign: "center",
          backdropFilter: "blur(10px)", boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
        }}>
          <img src="/logo.png" alt="Logo" style={{ width: "70px", marginBottom: "15px", filter: "drop-shadow(0 0 10px rgba(197,160,89,0.4))" }} />
          <h2 style={{ color: "#c5a059", marginBottom: "4px", fontSize: "0.85rem", letterSpacing: "3px", fontFamily: "Syncopate, sans-serif" }}>AUTO MOTO KLUB BALKAN</h2>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.75rem", marginBottom: "28px", letterSpacing: "1px" }}>FOUNDER DASHBOARD</p>
          <input type="email" placeholder="E-Mail" value={email} onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            style={{ width: "100%", padding: "13px 15px", marginBottom: "10px", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(197,160,89,0.3)", borderRadius: "8px", color: "white", fontFamily: "Montserrat, sans-serif", fontSize: "0.9rem", outline: "none", boxSizing: "border-box" }} />
          <input type="password" placeholder="Passwort" value={pass} onChange={(e) => setPass(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            style={{ width: "100%", padding: "13px 15px", marginBottom: "6px", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(197,160,89,0.3)", borderRadius: "8px", color: "white", fontFamily: "Montserrat, sans-serif", fontSize: "0.9rem", outline: "none", boxSizing: "border-box" }} />
          {error && <p style={{ color: "#e63946", fontSize: "0.8rem", marginBottom: "10px" }}>{error}</p>}
          <button onClick={handleLogin}
            style={{ width: "100%", padding: "14px", background: "#c5a059", color: "#092e54", border: "none", borderRadius: "8px", fontWeight: "700", cursor: "pointer", fontFamily: "Montserrat, sans-serif", fontSize: "0.9rem", letterSpacing: "1px", marginTop: "8px" }}>
            ANMELDEN
          </button>
          <div style={{ margin: "20px 0", borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "16px" }}>
            <button onClick={enterDemo}
              style={{ width: "100%", padding: "12px", background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.6)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "8px", cursor: "pointer", fontFamily: "Montserrat, sans-serif", fontSize: "0.8rem" }}>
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
      <div style={{ width: "240px", background: "#092e54", color: "white", padding: "25px 16px", position: "fixed", height: "100vh", display: "flex", flexDirection: "column", overflowY: "auto" }}>
        <img src="/logo.png" alt="Logo" style={{ width: "50px", marginBottom: "10px", filter: "drop-shadow(0 0 8px rgba(197,160,89,0.4))" }} />
        <h2 style={{ color: "#c5a059", marginBottom: "2px", fontSize: "0.65rem", letterSpacing: "2px", fontFamily: "Syncopate, sans-serif" }}>AUTO MOTO KLUB BALKAN</h2>
        <p style={{ fontSize: "10px", opacity: 0.5, marginBottom: "20px", letterSpacing: "1px" }}>FOUNDER DASHBOARD</p>
        {isDemo && (
          <div style={{ background: "rgba(197,160,89,0.15)", border: "1px solid rgba(197,160,89,0.4)", borderRadius: "6px", padding: "7px 10px", fontSize: "10px", color: "#c5a059", marginBottom: "14px" }}>
            ⚠ Demo-Modus
          </div>
        )}
        <hr style={{ opacity: 0.1, marginBottom: "16px" }} />

        {SIDEBAR_ITEMS.map((item) => (
          <div key={item.key} onClick={() => setTab(item.key)} style={{
            padding: "11px 14px", cursor: "pointer", borderRadius: "8px", marginBottom: "3px",
            background: tab === item.key ? "rgba(197,160,89,0.15)" : "transparent",
            borderLeft: tab === item.key ? "3px solid #c5a059" : "3px solid transparent",
            color: tab === item.key ? "#c5a059" : "rgba(255,255,255,0.7)",
            fontSize: "0.82rem", transition: "0.2s", display: "flex", alignItems: "center", gap: "9px",
          }}>
            <span>{item.icon}</span> {item.label}
            {item.key === "pending" && pendingCount > 0 && (
              <span style={{ marginLeft: "auto", background: "#800020", color: "white", borderRadius: "10px", padding: "2px 6px", fontSize: "10px", fontWeight: "bold" }}>{pendingCount}</span>
            )}
            {item.key === "sos" && openSosCount > 0 && (
              <span style={{ marginLeft: "auto", background: "#e63946", color: "white", borderRadius: "10px", padding: "2px 6px", fontSize: "10px", fontWeight: "bold" }}>{openSosCount}</span>
            )}
            {item.key === "grawe" && graweCount > 0 && (
              <span style={{ marginLeft: "auto", background: "#c5a059", color: "#092e54", borderRadius: "10px", padding: "2px 6px", fontSize: "10px", fontWeight: "bold" }}>{graweCount}</span>
            )}
          </div>
        ))}

        <div style={{ marginTop: "auto", paddingTop: "16px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div onClick={handleLogout} style={{ padding: "11px 14px", cursor: "pointer", color: "rgba(255,255,255,0.4)", fontSize: "0.82rem", display: "flex", gap: "9px", alignItems: "center" }}>
            🚪 Abmelden
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ marginLeft: "240px", padding: "28px", width: "100%", boxSizing: "border-box" }}>

        {/* Top Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "14px", marginBottom: "24px" }}>
          {[
            { label: "Gesamt", value: members.length, color: "#092e54", icon: "👥" },
            { label: "Aktiv", value: activeCount, color: "#27ae60", icon: "✅" },
            { label: "Ausstehend", value: pendingCount, color: "#800020", icon: "⏳" },
            { label: "GRAWE", value: graweCount, color: "#c5a059", icon: "🛡️" },
            { label: "Einnahmen", value: `${totalRevenue.toFixed(0)}€`, color: "#6a0dad", icon: "💰" },
          ].map((s) => (
            <div key={s.label} style={{ background: "white", borderRadius: "12px", padding: "18px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)", borderLeft: `4px solid ${s.color}` }}>
              <div style={{ fontSize: "1.5rem", marginBottom: "4px" }}>{s.icon}</div>
              <div style={{ fontSize: "1.6rem", fontWeight: "700", color: s.color }}>{s.value}</div>
              <div style={{ fontSize: "0.75rem", color: "#888", marginTop: "2px" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* ── SOS NOTRUFE ── */}
        {tab === "sos" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px", marginBottom: "20px" }}>
              {[
                { label: "Gesamt Notrufe", value: sosCalls.length, color: "#092e54", icon: "🆘" },
                { label: "Offen / Aktiv", value: openSosCount, color: "#e63946", icon: "🔴" },
                { label: "Abgeschlossen", value: sosCalls.filter(s => s.status === "završeno" || s.status === "ZAVRŠENO").length, color: "#27ae60", icon: "✅" },
              ].map((s) => (
                <div key={s.label} style={{ background: "white", borderRadius: "12px", padding: "18px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)", borderLeft: `4px solid ${s.color}` }}>
                  <div style={{ fontSize: "1.4rem", marginBottom: "4px" }}>{s.icon}</div>
                  <div style={{ fontSize: "1.5rem", fontWeight: "700", color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: "0.75rem", color: "#888" }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div style={{ background: "white", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                <div>
                  <h2 style={{ color: "#092e54", fontSize: "1rem", fontWeight: "700", marginBottom: "4px" }}>🆘 SOS Notrufe — Echtzeit</h2>
                  <p style={{ color: "#888", fontSize: "0.82rem" }}>Alle Pannenmeldungen, neueste zuerst</p>
                </div>
              </div>

              {sosCalls.length === 0 ? (
                <div style={{ textAlign: "center", padding: "50px", color: "#aaa" }}>
                  <div style={{ fontSize: "3rem", marginBottom: "10px" }}>🆘</div>
                  <p>Keine SOS-Meldungen vorhanden.</p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  {sosCalls.map((s) => {
                    const isOpen = s.status !== "završeno" && s.status !== "ZAVRŠENO";
                    const statusColor = isOpen ? "#e63946" : "#27ae60";
                    const statusLabel = s.status === "završeno" || s.status === "ZAVRŠENO" ? "✓ Abgeschlossen" : s.status === "U TOKU" ? "🔄 In Bearbeitung" : "🔴 Neu / Offen";
                    return (
                      <div key={s.id} style={{ border: `1px solid ${isOpen ? "#fcd4d7" : "#d4edda"}`, borderLeft: `4px solid ${statusColor}`, borderRadius: "10px", padding: "18px", background: isOpen ? "#fff8f8" : "#f8fff9" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "10px" }}>
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                              <span style={{ fontWeight: "700", fontSize: "1rem", color: "#092e54" }}>{s.name}</span>
                              {s.package && (
                                <span style={{ background: (PKG_COLOR[s.package] || "#555") + "22", color: PKG_COLOR[s.package] || "#555", padding: "2px 8px", borderRadius: "4px", fontSize: "11px", fontWeight: "bold" }}>{s.package}</span>
                              )}
                              <span style={{ background: statusColor + "22", color: statusColor, padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "bold" }}>{statusLabel}</span>
                            </div>
                            <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", fontSize: "0.83rem", color: "#555" }}>
                              {s.memberID && <span>🪪 {s.memberID}</span>}
                              {s.plate && <span>🚗 {s.plate}</span>}
                              {s.phone && <span>📞 {s.phone}</span>}
                              {s.panneLabel && <span>🔧 {s.panneLabel}</span>}
                              {s.assignedDriver && <span>👤 Fahrer: {s.assignedDriver}</span>}
                            </div>
                          </div>
                          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                            {s.lat && s.lng && (
                              <button
                                onClick={() => window.open(`https://www.google.com/maps?q=${s.lat},${s.lng}`, "_blank")}
                                style={{ padding: "8px 14px", background: "#092e54", color: "white", border: "none", borderRadius: "7px", fontWeight: "700", cursor: "pointer", fontSize: "0.8rem" }}
                              >
                                🗺 Karte
                              </button>
                            )}
                            {s.phone && (
                              <a href={`tel:${s.phone}`}
                                style={{ padding: "8px 14px", background: "#27ae60", color: "white", border: "none", borderRadius: "7px", fontWeight: "700", cursor: "pointer", fontSize: "0.8rem", textDecoration: "none" }}
                              >
                                📞 Anrufen
                              </a>
                            )}
                          </div>
                        </div>
                        {s.lat && s.lng && (
                          <div style={{ marginTop: "10px", paddingTop: "10px", borderTop: "1px solid rgba(0,0,0,0.06)", fontSize: "0.78rem", color: "#aaa" }}>
                            📍 GPS: {s.lat.toFixed(4)}, {s.lng.toFixed(4)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── MEMBERS ── */}
        {(tab === "users" || tab === "pending") && (
          <div style={{ background: "white", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
              <h2 style={{ color: "#092e54", fontSize: "1rem", fontWeight: "700" }}>
                {tab === "pending" ? "⏳ Ausstehende Mitglieder" : "👥 Alle Mitglieder"}
              </h2>
              <span style={{ fontSize: "0.8rem", color: "#888" }}>{members.filter((u) => tab === "pending" ? u.status !== "zugang_aktiv" : true).length} Einträge</span>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8f9fa" }}>
                    {["Mitgl.-Nr.", "Name", "E-Mail", "Kennzeichen", "Paket", "GRAWE", "Preis", "Status", "Aktion"].map((h) => (
                      <th key={h} style={{ padding: "11px 12px", borderBottom: "2px solid #eee", textAlign: "left", fontSize: "0.72rem", color: "#092e54", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px", whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {members.filter((u) => tab === "pending" ? u.status !== "zugang_aktiv" : true).map((u) => {
                    const isActive = u.status === "zugang_aktiv";
                    return (
                      <tr key={u.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
                        <td style={{ padding: "11px 12px", fontWeight: "700", fontSize: "0.8rem", color: "#092e54", whiteSpace: "nowrap" }}>{u.memberID}</td>
                        <td style={{ padding: "11px 12px", fontWeight: "600", whiteSpace: "nowrap" }}>{u.firstName} {u.lastName}</td>
                        <td style={{ padding: "11px 12px", fontSize: "0.82rem", color: "#555" }}>{u.email}</td>
                        <td style={{ padding: "11px 12px", fontSize: "0.82rem", color: "#555", whiteSpace: "nowrap" }}>{u.licensePlate || "—"}</td>
                        <td style={{ padding: "11px 12px" }}>
                          <span style={{ padding: "3px 8px", borderRadius: "4px", fontSize: "11px", fontWeight: "bold", background: (PKG_COLOR[u.package] || "#555") + "22", color: PKG_COLOR[u.package] || "#555" }}>
                            {u.package}
                          </span>
                        </td>
                        <td style={{ padding: "11px 12px", textAlign: "center" }}>
                          {u.isGraweCustomer
                            ? <span title="GRAWE Kunde" style={{ fontSize: "16px" }}>🛡️</span>
                            : <span style={{ color: "#ddd", fontSize: "12px" }}>—</span>}
                        </td>
                        <td style={{ padding: "11px 12px", whiteSpace: "nowrap" }}>
                          {u.finalPrice != null ? (
                            <span style={{ fontWeight: "700", color: u.isGraweCustomer ? "#c5a059" : "#092e54", fontSize: "0.85rem" }}>
                              {u.finalPrice}€
                              {u.isGraweCustomer && <span style={{ fontSize: "10px", color: "#27ae60", marginLeft: "4px" }}>−10%</span>}
                            </span>
                          ) : "—"}
                        </td>
                        <td style={{ padding: "11px 12px" }}>
                          <span style={{ padding: "3px 9px", borderRadius: "20px", fontSize: "11px", fontWeight: "bold", background: isActive ? "#d4edda" : "#fff3cd", color: isActive ? "#155724" : "#856404", whiteSpace: "nowrap" }}>
                            {isActive ? "✓ AKTIV" : "⏳ WARTET"}
                          </span>
                        </td>
                        <td style={{ padding: "11px 12px", display: "flex", gap: "5px" }}>
                          {!isActive && (
                            <button onClick={() => activateUser(u.id)} style={{ padding: "5px 10px", background: "#27ae60", color: "white", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontSize: "11px", whiteSpace: "nowrap" }}>
                              Aktivieren
                            </button>
                          )}
                          <button onClick={() => deleteUser(u.id)} style={{ padding: "5px 9px", background: "#800020", color: "white", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontSize: "11px" }}>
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
        )}

        {/* ── GRAWE ── */}
        {tab === "grawe" && (
          <div style={{ background: "white", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
              <div>
                <h2 style={{ color: "#092e54", fontSize: "1rem", fontWeight: "700", marginBottom: "4px" }}>🛡️ GRAWE Versicherungskunden</h2>
                <p style={{ color: "#888", fontSize: "0.82rem" }}>Mitglieder mit 10% GRAWE-Rabatt — {graweCount} Kunden</p>
              </div>
              <div style={{ background: "rgba(197,160,89,0.1)", border: "1px solid rgba(197,160,89,0.4)", borderRadius: "10px", padding: "12px 20px", textAlign: "center" }}>
                <div style={{ fontSize: "0.7rem", color: "#888", marginBottom: "2px" }}>Ersparnis gesamt</div>
                <div style={{ fontSize: "1.4rem", fontWeight: "800", color: "#c5a059" }}>
                  {members.filter(m => m.isGraweCustomer && m.basePrice && m.finalPrice)
                    .reduce((s, m) => s + ((m.basePrice || 0) - (m.finalPrice || 0)), 0).toFixed(2)}€
                </div>
              </div>
            </div>

            {graweCount === 0 ? (
              <div style={{ textAlign: "center", padding: "50px", color: "#aaa" }}>
                <div style={{ fontSize: "3rem", marginBottom: "10px" }}>🛡️</div>
                <p>Noch keine GRAWE-Kunden registriert.</p>
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#fffbf0" }}>
                      {["Mitgl.-Nr.", "Name", "E-Mail", "Paket", "Normalpreis", "GRAWE Preis", "Ersparnis", "Status"].map((h) => (
                        <th key={h} style={{ padding: "11px 12px", borderBottom: "2px solid #f0e6c8", textAlign: "left", fontSize: "0.72rem", color: "#c5a059", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {members.filter(m => m.isGraweCustomer).map((u) => {
                      const saved = ((u.basePrice || 0) - (u.finalPrice || 0)).toFixed(2);
                      const isActive = u.status === "zugang_aktiv";
                      return (
                        <tr key={u.id} style={{ borderBottom: "1px solid #fdf6e3" }}>
                          <td style={{ padding: "11px 12px", fontWeight: "700", fontSize: "0.8rem", color: "#092e54" }}>{u.memberID}</td>
                          <td style={{ padding: "11px 12px", fontWeight: "600" }}>{u.firstName} {u.lastName}</td>
                          <td style={{ padding: "11px 12px", fontSize: "0.82rem", color: "#555" }}>{u.email}</td>
                          <td style={{ padding: "11px 12px" }}>
                            <span style={{ padding: "3px 8px", borderRadius: "4px", fontSize: "11px", fontWeight: "bold", background: (PKG_COLOR[u.package] || "#555") + "22", color: PKG_COLOR[u.package] || "#555" }}>
                              {u.package}
                            </span>
                          </td>
                          <td style={{ padding: "11px 12px", color: "#aaa", textDecoration: "line-through", fontSize: "0.85rem" }}>{u.basePrice}€</td>
                          <td style={{ padding: "11px 12px", fontWeight: "800", color: "#c5a059", fontSize: "0.95rem" }}>{u.finalPrice}€</td>
                          <td style={{ padding: "11px 12px" }}>
                            <span style={{ color: "#27ae60", fontWeight: "700", fontSize: "0.85rem" }}>−{saved}€</span>
                          </td>
                          <td style={{ padding: "11px 12px" }}>
                            <span style={{ padding: "3px 9px", borderRadius: "20px", fontSize: "11px", fontWeight: "bold", background: isActive ? "#d4edda" : "#fff3cd", color: isActive ? "#155724" : "#856404" }}>
                              {isActive ? "✓ AKTIV" : "⏳ WARTET"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── AGENTS / VERTRIEBSNETZ ── */}
        {tab === "agents" && (
          <div>
            {/* Agent Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px", marginBottom: "20px" }}>
              {[
                { label: "Agenten gesamt", value: agents.length, color: "#092e54", icon: "👔" },
                { label: "Verkäufe gesamt", value: agents.reduce((s, a) => s + a.totalSales, 0), color: "#27ae60", icon: "📋" },
                { label: "Provisionen gesamt", value: `${totalCommission.toFixed(2)}€`, color: "#c5a059", icon: "💰" },
              ].map((s) => (
                <div key={s.label} style={{ background: "white", borderRadius: "12px", padding: "18px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)", borderLeft: `4px solid ${s.color}` }}>
                  <div style={{ fontSize: "1.4rem", marginBottom: "4px" }}>{s.icon}</div>
                  <div style={{ fontSize: "1.5rem", fontWeight: "700", color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: "0.75rem", color: "#888" }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div style={{ background: "white", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                <div>
                  <h2 style={{ color: "#092e54", fontSize: "1rem", fontWeight: "700", marginBottom: "4px" }}>👔 Vertriebsnetz — Agenten</h2>
                  <p style={{ color: "#888", fontSize: "0.82rem" }}>Vertreter die Mitgliedschaften verkaufen</p>
                </div>
                <button onClick={() => setShowAgentForm(!showAgentForm)}
                  style={{ padding: "10px 18px", background: "#092e54", color: "white", border: "none", borderRadius: "8px", fontWeight: "700", cursor: "pointer", fontSize: "0.83rem" }}>
                  + Agent hinzufügen
                </button>
              </div>

              {showAgentForm && (
                <div style={{ background: "#f8f9fa", borderRadius: "10px", padding: "20px", marginBottom: "20px", border: "1px solid #e9ecef" }}>
                  <h3 style={{ color: "#092e54", fontSize: "0.9rem", marginBottom: "14px", fontWeight: "700" }}>Neuer Agent</h3>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "10px" }}>
                    <input style={inp} placeholder="Name *" value={agentForm.name} onChange={(e) => setAgentForm(p => ({ ...p, name: e.target.value }))} />
                    <input style={inp} placeholder="E-Mail *" value={agentForm.email} onChange={(e) => setAgentForm(p => ({ ...p, email: e.target.value }))} />
                    <input style={inp} placeholder="Telefon" value={agentForm.phone} onChange={(e) => setAgentForm(p => ({ ...p, phone: e.target.value }))} />
                    <input style={inp} placeholder="Region / Stadt" value={agentForm.region} onChange={(e) => setAgentForm(p => ({ ...p, region: e.target.value }))} />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
                    <label style={{ fontSize: "0.83rem", color: "#555", whiteSpace: "nowrap" }}>Provision (%):</label>
                    <input style={{ ...inp, width: "80px" }} type="number" min="1" max="30" value={agentForm.commissionRate}
                      onChange={(e) => setAgentForm(p => ({ ...p, commissionRate: Number(e.target.value) }))} />
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button onClick={addAgent} style={{ padding: "9px 20px", background: "#27ae60", color: "white", border: "none", borderRadius: "7px", fontWeight: "700", cursor: "pointer", fontSize: "0.83rem" }}>Speichern</button>
                    <button onClick={() => setShowAgentForm(false)} style={{ padding: "9px 16px", background: "#eee", color: "#555", border: "none", borderRadius: "7px", cursor: "pointer", fontSize: "0.83rem" }}>Abbrechen</button>
                  </div>
                </div>
              )}

              {agents.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px", color: "#aaa" }}>
                  <div style={{ fontSize: "3rem", marginBottom: "10px" }}>👔</div>
                  <p>Noch keine Agenten eingetragen.</p>
                </div>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#f8f9fa" }}>
                      {["Sales-ID", "Name", "E-Mail", "Telefon", "Region", "Provision", "Verkäufe", "Aktion"].map((h) => (
                        <th key={h} style={{ padding: "11px 12px", borderBottom: "2px solid #eee", textAlign: "left", fontSize: "0.72rem", color: "#092e54", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {agents.map((a) => (
                      <tr key={a.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
                        <td style={{ padding: "11px 12px" }}>
                          <span style={{ background: "#092e54", color: "#c5a059", padding: "4px 10px", borderRadius: "5px", fontWeight: "800", fontSize: "12px", fontFamily: "monospace", letterSpacing: 1 }}>{a.salesId || "—"}</span>
                        </td>
                        <td style={{ padding: "11px 12px", fontWeight: "700", fontSize: "0.85rem", color: "#092e54" }}>{a.name}</td>
                        <td style={{ padding: "11px 12px", fontSize: "0.82rem", color: "#555" }}>{a.email}</td>
                        <td style={{ padding: "11px 12px", fontSize: "0.82rem", color: "#555" }}>{a.phone || "—"}</td>
                        <td style={{ padding: "11px 12px", fontSize: "0.82rem", color: "#555" }}>{a.region || "—"}</td>
                        <td style={{ padding: "11px 12px" }}>
                          <span style={{ background: "#e8f5e9", color: "#27ae60", padding: "3px 8px", borderRadius: "4px", fontWeight: "700", fontSize: "12px" }}>{a.commissionRate}%</span>
                        </td>
                        <td style={{ padding: "11px 12px", fontWeight: "700", color: "#092e54" }}>{a.totalSales}</td>
                        <td style={{ padding: "11px 12px" }}>
                          <button onClick={() => deleteAgent(a.id)} style={{ padding: "5px 9px", background: "#800020", color: "white", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontSize: "11px" }}>✕</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ── FAHRER-BEWERTUNGEN ── */}
        {tab === "drivers" && (
          <div style={{ background: "white", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
            <div style={{ marginBottom: "20px" }}>
              <h2 style={{ color: "#092e54", fontSize: "1rem", fontWeight: "700", marginBottom: "4px" }}>🚐 Fahrer-Bewertungen</h2>
              <p style={{ color: "#888", fontSize: "0.82rem" }}>
                Bewertungen beeinflussen direkt die Dispatch-Priorität — Top-Fahrer werden bevorzugt zugeteilt. ({drivers.length} Fahrer)
              </p>
            </div>

            {/* Legende */}
            <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "20px", padding: "12px 16px", background: "#f8f9fa", borderRadius: "8px", fontSize: "0.78rem", color: "#555" }}>
              <span>⭐⭐⭐⭐⭐ = <strong>+2 Min. Bonus</strong> (bevorzugt)</span>
              <span>⭐⭐⭐⭐ = <strong>+1 Min. Bonus</strong></span>
              <span>⭐⭐⭐ = <strong>Neutral</strong></span>
              <span>⭐⭐ = <strong>−1 Min. Malus</strong></span>
              <span>⭐ = <strong>−2 Min. Malus</strong> (benachteiligt)</span>
            </div>

            {drivers.length === 0 && (
              <p style={{ color: "#aaa", textAlign: "center", padding: "40px" }}>Keine Fahrer gefunden. Legen Sie Fahrer mit role="driver" in Firebase an.</p>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {drivers.map(d => {
                const fullName = [d.firstName, d.lastName].filter(Boolean).join(" ") || d.memberID || d.id;
                const rating = d.rating ?? 3;
                const dispatchLabel =
                  rating >= 4.5 ? { text: "🏆 Top-Fahrer — Bevorzugter Dispatch", color: "#c5a059" } :
                  rating >= 3.5 ? { text: "✅ Gute Bewertung",                    color: "#2a7a4f" } :
                                  { text: "⚠ Niedrige Bewertung",                 color: "#c0392b" };
                return (
                  <div key={d.id} style={{
                    display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap",
                    padding: "16px 20px", borderRadius: "10px", border: "1px solid #e8e8e8",
                    background: d.isAvailable ? "#f0fff4" : "#fafafa",
                    transition: "box-shadow 0.2s",
                  }}>
                    {/* Status-Indikator */}
                    <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: d.isAvailable ? "#27ae60" : "#bbb", flexShrink: 0 }} title={d.isAvailable ? "Online" : "Offline"} />

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: "160px" }}>
                      <div style={{ fontWeight: "700", color: "#092e54", fontSize: "0.92rem" }}>{fullName}</div>
                      <div style={{ color: "#888", fontSize: "0.78rem", marginTop: "2px" }}>
                        {d.memberID && <span style={{ marginRight: "8px" }}>🪪 {d.memberID}</span>}
                        {d.city && <span style={{ marginRight: "8px" }}>📍 {d.city}</span>}
                        {d.phone && <span>📞 {d.phone}</span>}
                      </div>
                      {d.pendingCallId && (
                        <div style={{ marginTop: "4px", fontSize: "0.75rem", color: "#e67e22", fontWeight: "600" }}>
                          🚨 Aktiver Einsatz: {d.pendingCallId}
                        </div>
                      )}
                    </div>

                    {/* Sterne + Label */}
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px" }}>
                      <StarRating rating={rating} count={d.ratingCount} onRate={(stars) => rateDriver(d.id, stars)} />
                      <span style={{ fontSize: "0.72rem", fontWeight: "600", color: dispatchLabel.color }}>{dispatchLabel.text}</span>
                    </div>

                    {/* Status-Badge */}
                    <div style={{
                      padding: "4px 10px", borderRadius: "20px", fontSize: "0.74rem", fontWeight: "600",
                      background: d.isAvailable ? "#d4edda" : "#e9ecef",
                      color: d.isAvailable ? "#155724" : "#6c757d",
                    }}>
                      {d.isAvailable ? "🟢 Online" : "⚫ Offline"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── SERVICE PARTNERS / DIENSTLEISTER ── */}
        {tab === "partners" && (
          <div style={{ background: "white", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
              <div>
                <h2 style={{ color: "#092e54", fontSize: "1rem", fontWeight: "700", marginBottom: "4px" }}>🔧 Dienstleistungspartner</h2>
                <p style={{ color: "#888", fontSize: "0.82rem" }}>Abschleppdienste, Werkstätten, Pannenhilfe — {partners.length} Partner</p>
              </div>
              <button onClick={() => setShowPartnerForm(!showPartnerForm)}
                style={{ padding: "10px 18px", background: "#092e54", color: "white", border: "none", borderRadius: "8px", fontWeight: "700", cursor: "pointer", fontSize: "0.83rem" }}>
                + Partner hinzufügen
              </button>
            </div>

            {showPartnerForm && (
              <div style={{ background: "#f8f9fa", borderRadius: "10px", padding: "20px", marginBottom: "20px", border: "1px solid #e9ecef" }}>
                <h3 style={{ color: "#092e54", fontSize: "0.9rem", marginBottom: "4px", fontWeight: "700" }}>Neuer Dienstleister</h3>
                <p style={{ fontSize: "0.78rem", color: "#888", marginBottom: "14px" }}>Mit E-Mail: Partner erhält automatisch eine Einladung und setzt sein Passwort selbst.</p>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "10px" }}>
                  <input style={inp} placeholder="Name des Unternehmens *" value={partnerForm.name} onChange={(e) => setPartnerForm(p => ({ ...p, name: e.target.value }))} />
                  <select style={inp} value={partnerForm.type} onChange={(e) => setPartnerForm(p => ({ ...p, type: e.target.value }))}>
                    {PARTNER_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <input style={inp} placeholder="Stadt *" value={partnerForm.city} onChange={(e) => setPartnerForm(p => ({ ...p, city: e.target.value }))} />
                  <input style={inp} placeholder="Telefon" value={partnerForm.phone} onChange={(e) => setPartnerForm(p => ({ ...p, phone: e.target.value }))} />
                  <input style={inp} placeholder="Adresse" value={partnerForm.address} onChange={(e) => setPartnerForm(p => ({ ...p, address: e.target.value }))} />
                  <input style={inp} placeholder="Abdeckungsgebiet (z.B. Beograd + 50km)" value={partnerForm.coverage} onChange={(e) => setPartnerForm(p => ({ ...p, coverage: e.target.value }))} />
                </div>

                {/* Email invite field */}
                <div style={{ marginBottom: "14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                    <span style={{ fontSize: "0.78rem", color: "#092e54", fontWeight: "700" }}>📧 E-Mail-Einladung (optional)</span>
                    <span style={{ background: "#e8f5e9", color: "#27ae60", padding: "2px 8px", borderRadius: "10px", fontSize: "0.7rem", fontWeight: "700" }}>EMPFOHLEN</span>
                  </div>
                  <input
                    style={{ ...inp, borderColor: "#27ae60", borderWidth: "1.5px" }}
                    type="email"
                    placeholder="partner@email.com — Partner erhält Einladungs-E-Mail"
                    value={partnerForm.email}
                    onChange={(e) => setPartnerForm(p => ({ ...p, email: e.target.value }))}
                  />
                  <p style={{ fontSize: "0.72rem", color: "#888", marginTop: "5px" }}>
                    Firebase sendet automatisch eine E-Mail mit Link zum Passwort setzen. Der Partner kann sich danach einloggen.
                  </p>
                </div>

                {/* Feedback */}
                {partnerMsg && (
                  <div style={{ padding: "12px 16px", borderRadius: "8px", marginBottom: "12px", fontSize: "0.83rem", fontWeight: "600", background: partnerMsg.type === "success" ? "#e8f5e9" : "#fdecea", color: partnerMsg.type === "success" ? "#1b5e20" : "#b71c1c", border: `1px solid ${partnerMsg.type === "success" ? "#a5d6a7" : "#ef9a9a"}` }}>
                    {partnerMsg.text}
                  </div>
                )}

                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    onClick={addPartner}
                    disabled={partnerSaving}
                    style={{ padding: "10px 22px", background: partnerSaving ? "#aaa" : "#27ae60", color: "white", border: "none", borderRadius: "7px", fontWeight: "700", cursor: partnerSaving ? "not-allowed" : "pointer", fontSize: "0.83rem" }}
                  >
                    {partnerSaving ? "⏳ Wird gespeichert..." : "💾 Speichern & Einladen"}
                  </button>
                  <button onClick={() => { setShowPartnerForm(false); setPartnerMsg(null); }} style={{ padding: "10px 16px", background: "#eee", color: "#555", border: "none", borderRadius: "7px", cursor: "pointer", fontSize: "0.83rem" }}>Abbrechen</button>
                </div>
              </div>
            )}

            {partners.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px", color: "#aaa" }}>
                <div style={{ fontSize: "3rem", marginBottom: "10px" }}>🔧</div>
                <p>Noch keine Dienstleister eingetragen.</p>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "14px" }}>
                {partners.map((p) => {
                  const typeColor: Record<string, string> = {
                    Abschleppdienst: "#800020", Werkstatt: "#092e54", Pannenhilfe: "#e67e22",
                    Reifenservice: "#27ae60", Karosserie: "#6a0dad", Sonstiges: "#555"
                  };
                  const color = typeColor[p.type] || "#555";
                  return (
                    <div key={p.id} style={{ border: "1px solid #eee", borderRadius: "10px", padding: "18px", position: "relative", borderTop: `3px solid ${color}` }}>
                      <button onClick={() => deletePartner(p.id)}
                        style={{ position: "absolute", top: "12px", right: "12px", padding: "3px 8px", background: "#800020", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontSize: "11px" }}>✕</button>
                      <div style={{ marginBottom: "6px" }}>
                        <span style={{ background: color + "18", color: color, padding: "3px 8px", borderRadius: "4px", fontSize: "10px", fontWeight: "700", textTransform: "uppercase" }}>{p.type}</span>
                      </div>
                      <h3 style={{ color: "#092e54", fontSize: "0.95rem", fontWeight: "700", margin: "8px 0 4px" }}>{p.name}</h3>

                      {/* ── 5-Sterne-Bewertung ── */}
                      <div style={{ marginBottom: "10px", padding: "10px 0 8px", borderBottom: "1px solid #f5f5f5" }}>
                        <div style={{ fontSize: "0.7rem", color: "#aaa", fontWeight: 600, letterSpacing: "0.5px", marginBottom: 5, textTransform: "uppercase" }}>
                          Dispatch-Priorität
                        </div>
                        <StarRating
                          rating={p.rating}
                          count={p.ratingCount}
                          onRate={(stars) => ratePartner(p.id, stars)}
                        />
                        {p.rating == null && (
                          <div style={{ fontSize: "0.7rem", color: "#bbb", marginTop: 4, fontStyle: "italic" }}>
                            Klicke einen Stern um zu bewerten
                          </div>
                        )}
                        {p.rating != null && (
                          <div style={{ fontSize: "0.7rem", color: "#888", marginTop: 4 }}>
                            {p.rating >= 4.5
                              ? "🏆 Top-Partner — Bevorzugter Dispatch"
                              : p.rating >= 3.5
                                ? "✅ Gute Bewertung"
                                : "⚠ Niedrige Bewertung — geringere Dispatch-Priorität"}
                          </div>
                        )}
                      </div>

                      <div style={{ fontSize: "0.82rem", color: "#555", lineHeight: 1.7 }}>
                        {p.city && <div>📍 {p.city}{p.address ? ` — ${p.address}` : ""}</div>}
                        {p.phone && <div>📞 {p.phone}</div>}
                        {p.coverage && <div>🗺️ {p.coverage}</div>}
                        {(p as any).email && <div>📧 {(p as any).email}</div>}
                      </div>
                      <div style={{ marginTop: "10px", display: "flex", gap: "6px", flexWrap: "wrap" }}>
                        <span style={{ background: "#d4edda", color: "#155724", padding: "3px 8px", borderRadius: "20px", fontSize: "11px", fontWeight: "bold" }}>● AKTIV</span>
                        {(p as any).inviteSent && <span style={{ background: "#e3f2fd", color: "#0d47a1", padding: "3px 8px", borderRadius: "20px", fontSize: "11px", fontWeight: "bold" }}>✉ Eingeladen</span>}
                        {(p as any).uid && <span style={{ background: "#f3e5f5", color: "#6a1b9a", padding: "3px 8px", borderRadius: "20px", fontSize: "11px", fontWeight: "bold" }}>🔑 Login-Zugang</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── PARTNER CARDS ── */}
        {tab === "partnerCards" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ color: "var(--gold)", margin: 0 }}>Partnervorteile — Startseite</h2>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                {partnerCardsMsg && (
                  <span style={{ color: partnerCardsMsg === "Gespeichert!" ? "#27ae60" : "#c0392b", fontWeight: 600 }}>
                    {partnerCardsMsg}
                  </span>
                )}
                <button
                  onClick={savePartnerCards}
                  disabled={partnerCardsSaving}
                  style={{ background: "var(--gold)", color: "#0a1a2a", border: "none", borderRadius: 6, padding: "8px 20px", fontWeight: 700, cursor: "pointer", fontSize: 14 }}
                >
                  {partnerCardsSaving ? "Speichern..." : "Speichern"}
                </button>
              </div>
            </div>
            <p style={{ color: "#aaa", marginBottom: 24, fontSize: 13 }}>
              Hier kannst du alle 6 Partnerfelder auf der Startseite bearbeiten. Lasse "Name" leer um ein Feld auszublenden.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              {partnerCards.map((p, i) => (
                <div key={i} style={{ background: "#1a2235", borderRadius: 10, padding: 20, border: "1px solid #2a3a55" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                    <span style={{ fontSize: 24 }}>{p.icon}</span>
                    <strong style={{ color: "var(--gold)" }}>Partner {i + 1}</strong>
                  </div>
                  <div style={{ display: "grid", gap: 10 }}>
                    <label style={{ color: "#ccc", fontSize: 13 }}>
                      Icon (Emoji)
                      <input
                        value={p.icon}
                        onChange={e => updatePartnerCard(i, "icon", e.target.value)}
                        style={{ display: "block", width: "100%", background: "#0e1a2e", color: "#fff", border: "1px solid #2a3a55", borderRadius: 6, padding: "6px 10px", marginTop: 4, fontSize: 16, boxSizing: "border-box" }}
                      />
                    </label>
                    <label style={{ color: "#ccc", fontSize: 13 }}>
                      Name (leer = versteckt)
                      <input
                        value={p.name}
                        onChange={e => updatePartnerCard(i, "name", e.target.value)}
                        placeholder="z.B. GRAWE SRBIJA"
                        style={{ display: "block", width: "100%", background: "#0e1a2e", color: "#fff", border: "1px solid #2a3a55", borderRadius: 6, padding: "6px 10px", marginTop: 4, boxSizing: "border-box" }}
                      />
                    </label>
                    <label style={{ color: "#ccc", fontSize: 13 }}>
                      Kategorie
                      <input
                        value={p.category}
                        onChange={e => updatePartnerCard(i, "category", e.target.value)}
                        placeholder="z.B. Versicherung"
                        style={{ display: "block", width: "100%", background: "#0e1a2e", color: "#fff", border: "1px solid #2a3a55", borderRadius: 6, padding: "6px 10px", marginTop: 4, boxSizing: "border-box" }}
                      />
                    </label>
                    <label style={{ color: "#ccc", fontSize: 13 }}>
                      Rabatt (z.B. 15%)
                      <input
                        value={p.discount}
                        onChange={e => updatePartnerCard(i, "discount", e.target.value)}
                        placeholder="z.B. 15%"
                        style={{ display: "block", width: "100%", background: "#0e1a2e", color: "#fff", border: "1px solid #2a3a55", borderRadius: 6, padding: "6px 10px", marginTop: 4, boxSizing: "border-box" }}
                      />
                    </label>
                    <label style={{ color: "#ccc", fontSize: 13 }}>
                      Beschreibung
                      <textarea
                        value={p.desc}
                        onChange={e => updatePartnerCard(i, "desc", e.target.value)}
                        rows={3}
                        placeholder="Kurze Beschreibung des Partnervorteils..."
                        style={{ display: "block", width: "100%", background: "#0e1a2e", color: "#fff", border: "1px solid #2a3a55", borderRadius: 6, padding: "6px 10px", marginTop: 4, resize: "vertical", boxSizing: "border-box" }}
                      />
                    </label>
                    <label style={{ color: "#ccc", fontSize: 13 }}>
                      Akzentfarbe (HEX)
                      <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 4 }}>
                        <input
                          type="color"
                          value={p.accent}
                          onChange={e => updatePartnerCard(i, "accent", e.target.value)}
                          style={{ width: 40, height: 36, border: "none", background: "none", cursor: "pointer", padding: 0 }}
                        />
                        <input
                          value={p.accent}
                          onChange={e => updatePartnerCard(i, "accent", e.target.value)}
                          style={{ flex: 1, background: "#0e1a2e", color: "#fff", border: "1px solid #2a3a55", borderRadius: 6, padding: "6px 10px", boxSizing: "border-box" }}
                        />
                      </div>
                    </label>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ textAlign: "center", marginTop: 24 }}>
              <button
                onClick={savePartnerCards}
                disabled={partnerCardsSaving}
                style={{ background: "var(--gold)", color: "#0a1a2a", border: "none", borderRadius: 6, padding: "10px 32px", fontWeight: 700, cursor: "pointer", fontSize: 15 }}
              >
                {partnerCardsSaving ? "Speichern..." : "Änderungen speichern"}
              </button>
            </div>
          </div>
        )}

        {/* ── STATS ── */}
        {tab === "stats" && (() => {
          const panneCounts: Record<string, number> = {};
          sosCalls.forEach(s => { const k = s.panneLabel || "Sonstiges"; panneCounts[k] = (panneCounts[k] || 0) + 1; });
          const panneEntries = Object.entries(panneCounts).sort((a, b) => b[1] - a[1]);
          const maxPanne = panneEntries[0]?.[1] || 1;
          const graweErsparnis = members.filter(m => m.isGraweCustomer && m.basePrice && m.finalPrice).reduce((s, m) => s + ((m.basePrice || 0) - (m.finalPrice || 0)), 0);
          return (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>

            {/* Pakete */}
            <div style={{ background: "white", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
              <h3 style={{ color: "#092e54", fontSize: "0.95rem", fontWeight: "700", marginBottom: "18px" }}>📦 Mitglieder nach Paket</h3>
              {["Premium", "Auto", "Moto"].map((pkg) => {
                const count = members.filter(m => m.package === pkg).length;
                const pct = members.length ? Math.round(count / members.length * 100) : 0;
                return (
                  <div key={pkg} style={{ marginBottom: "14px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.83rem", marginBottom: "5px" }}>
                      <span style={{ fontWeight: "600" }}>{pkg}</span>
                      <span style={{ color: "#888" }}>{count} Mitglieder ({pct}%)</span>
                    </div>
                    <div style={{ background: "#f0f0f0", borderRadius: "4px", height: "8px" }}>
                      <div style={{ background: PKG_COLOR[pkg] || "#555", width: `${pct}%`, height: "8px", borderRadius: "4px", transition: "width 0.5s" }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Finanzen */}
            <div style={{ background: "white", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
              <h3 style={{ color: "#092e54", fontSize: "0.95rem", fontWeight: "700", marginBottom: "18px" }}>💰 Finanzen & GRAWE</h3>
              {[
                { label: "Gesamteinnahmen (aktiv)", value: `${totalRevenue.toFixed(2)}€`, color: "#27ae60", icon: "💶" },
                { label: "Ø Preis pro Mitglied", value: members.length ? `${(totalRevenue / members.length).toFixed(2)}€` : "—", color: "#092e54", icon: "📊" },
                { label: "GRAWE-Kunden", value: `${graweCount} von ${members.length}`, color: "#c5a059", icon: "🛡️" },
                { label: "GRAWE Ersparnis gewährt", value: `${graweErsparnis.toFixed(2)}€`, color: "#e67e22", icon: "🎁" },
                { label: "Provisionen Agenten", value: `${totalCommission.toFixed(2)}€`, color: "#6a0dad", icon: "👔" },
              ].map((row) => (
                <div key={row.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: "1px solid #f5f5f5" }}>
                  <span style={{ fontSize: "0.82rem", color: "#555" }}>{row.icon} {row.label}</span>
                  <span style={{ fontWeight: "700", color: row.color, fontSize: "0.9rem" }}>{row.value}</span>
                </div>
              ))}
            </div>

            {/* SOS Pannenmeldungen */}
            <div style={{ background: "white", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
              <h3 style={{ color: "#092e54", fontSize: "0.95rem", fontWeight: "700", marginBottom: "4px" }}>🆘 Pannenmeldungen nach Typ</h3>
              <p style={{ fontSize: "0.78rem", color: "#aaa", marginBottom: "16px" }}>{sosCalls.length} Meldungen gesamt</p>
              {panneEntries.length === 0 ? (
                <p style={{ color: "#aaa", fontSize: "0.85rem" }}>Noch keine Meldungen.</p>
              ) : panneEntries.map(([label, count]) => {
                const pct = Math.round(count / maxPanne * 100);
                return (
                  <div key={label} style={{ marginBottom: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", marginBottom: "4px" }}>
                      <span style={{ fontWeight: "600" }}>{label}</span>
                      <span style={{ color: "#888" }}>{count}x</span>
                    </div>
                    <div style={{ background: "#f0f0f0", borderRadius: "4px", height: "7px" }}>
                      <div style={{ background: "#e63946", width: `${pct}%`, height: "7px", borderRadius: "4px", transition: "width 0.5s" }} />
                    </div>
                  </div>
                );
              })}
              <div style={{ marginTop: "16px", paddingTop: "14px", borderTop: "1px solid #f0f0f0", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                {[
                  { label: "Offen", value: openSosCount, color: "#e63946" },
                  { label: "Abgeschlossen", value: sosCalls.filter(s => s.status === "završeno" || s.status === "ZAVRŠENO").length, color: "#27ae60" },
                ].map(s => (
                  <div key={s.label} style={{ background: "#f8f9fa", borderRadius: "8px", padding: "12px", textAlign: "center" }}>
                    <div style={{ fontSize: "1.4rem", fontWeight: "700", color: s.color }}>{s.value}</div>
                    <div style={{ fontSize: "0.72rem", color: "#888" }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Partner Vorteile */}
            <div style={{ background: "white", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
              <h3 style={{ color: "#092e54", fontSize: "0.95rem", fontWeight: "700", marginBottom: "4px" }}>🎁 Partner-Kategorien</h3>
              <p style={{ fontSize: "0.78rem", color: "#aaa", marginBottom: "16px" }}>{partners.length} aktive Dienstleister</p>
              {["Abschleppdienst", "Werkstatt", "Pannenhilfe", "Reifenservice", "Karosserie", "Sonstiges"].map(type => {
                const count = partners.filter(p => p.type === type).length;
                if (count === 0) return null;
                const typeColor: Record<string, string> = { Abschleppdienst: "#800020", Werkstatt: "#092e54", Pannenhilfe: "#e67e22", Reifenservice: "#27ae60", Karosserie: "#6a0dad", Sonstiges: "#555" };
                const color = typeColor[type] || "#555";
                return (
                  <div key={type} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: "1px solid #f5f5f5" }}>
                    <span style={{ fontSize: "0.83rem", color: "#555" }}>{type}</span>
                    <span style={{ background: color + "18", color, padding: "3px 10px", borderRadius: "4px", fontWeight: "700", fontSize: "12px" }}>{count} Partner</span>
                  </div>
                );
              })}
              <div style={{ marginTop: "16px", paddingTop: "14px", borderTop: "1px solid #f0f0f0" }}>
                <div style={{ fontSize: "0.78rem", color: "#aaa", marginBottom: "8px" }}>GRAWE-Versicherungskunden sparen durch Mitgliedschaft:</div>
                <div style={{ background: "rgba(197,160,89,0.1)", border: "1px solid rgba(197,160,89,0.3)", borderRadius: "8px", padding: "12px", textAlign: "center" }}>
                  <div style={{ fontSize: "1.5rem", fontWeight: "800", color: "#c5a059" }}>−{graweErsparnis.toFixed(2)}€</div>
                  <div style={{ fontSize: "0.72rem", color: "#888" }}>Gesamtersparnis GRAWE-Kunden</div>
                </div>
              </div>
            </div>

            {/* Netzwerk */}
            <div style={{ background: "white", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)", gridColumn: "1 / -1" }}>
              <h3 style={{ color: "#092e54", fontSize: "0.95rem", fontWeight: "700", marginBottom: "18px" }}>🌐 Gesamtnetzwerk-Übersicht</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "12px" }}>
                {[
                  { label: "Mitglieder", value: members.length, icon: "👥", color: "#092e54" },
                  { label: "Aktiv", value: activeCount, icon: "✅", color: "#27ae60" },
                  { label: "GRAWE", value: graweCount, icon: "🛡️", color: "#c5a059" },
                  { label: "SOS gesamt", value: sosCalls.length, icon: "🆘", color: "#e63946" },
                  { label: "Dienstleister", value: partners.length, icon: "🔧", color: "#800020" },
                  { label: "Agenten", value: agents.length, icon: "👔", color: "#6a0dad" },
                ].map((s) => (
                  <div key={s.label} style={{ background: "#f8f9fa", borderRadius: "10px", padding: "16px", textAlign: "center", borderTop: `3px solid ${s.color}` }}>
                    <div style={{ fontSize: "1.6rem", marginBottom: "4px" }}>{s.icon}</div>
                    <div style={{ fontSize: "1.5rem", fontWeight: "700", color: s.color }}>{s.value}</div>
                    <div style={{ fontSize: "0.7rem", color: "#888", marginTop: "2px" }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          );
        })()}
      </div>
    </div>
  );
}
