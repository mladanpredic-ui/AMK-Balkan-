import { useState } from "react";
import { useLocation } from "wouter";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { langOptions, flagUrl } from "@/lib/langOptions";

const langs: Record<string, Record<string, string>> = {
  sr: { sub: "Prijava članova", num: "Članski broj", pw: "Lozinka", btn: "PRIJAVI SE", foot: "Niste još član?", reg: "Registracija" },
  de: { sub: "Mitglieder-Login", num: "Kundennummer", pw: "Passwort", btn: "EINLOGGEN", foot: "Noch kein Mitglied?", reg: "Registrierung" },
  en: { sub: "Member Login", num: "Customer Number", pw: "Password", btn: "LOGIN", foot: "Not a member yet?", reg: "Register" },
  fr: { sub: "Connexion membre", num: "Numéro de client", pw: "Mot de passe", btn: "SE CONNECTER", foot: "Pas encore membre ?", reg: "Inscription" },
  ru: { sub: "Вход для членов", num: "Номер клиента", pw: "Пароль", btn: "ВОЙТИ", foot: "Еще не член?", reg: "Регистрация" },
};

export default function Login() {
  const [, navigate] = useLocation();
  const [lang, setLang] = useState("sr");
  const [num, setNum] = useState("");
  const [pw, setPw] = useState("");
  const [loading, setLoading] = useState(false);

  const t = langs[lang];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const q = query(collection(db, "users"), where("memberID", "==", num));
      const snap = await getDocs(q);

      if (snap.empty) {
        alert("Članski broj nije pronađen / Nummer nicht gefunden.");
        setLoading(false);
        return;
      }

      let found = false;
      snap.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.password === pw) {
          found = true;
          localStorage.setItem("currentUser", docSnap.id);
          navigate("/profil");
        }
      });

      if (!found) {
        alert("Pogrešna lozinka / Falsches Passwort.");
      }
    } catch {
      alert("Greška pri prijavi. Pokušajte ponovo.");
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div className="auth-container">
        <div className="lang-nav" style={{ marginBottom: "20px" }}>
          {langOptions.map((l) => (
            <button
              key={l.code}
              className={`l-btn${lang === l.code ? " active" : ""}`}
              onClick={() => setLang(l.code)}
              style={{ display: "flex", alignItems: "center", gap: 5 }}
            >
              <img src={flagUrl(l.flag)} alt={l.label} width="20" height="15" style={{ borderRadius: 2 }} />
              {l.label}
            </button>
          ))}
        </div>

        <h1 style={{ fontSize: "1.1rem", letterSpacing: "2px" }}>AUTO MOTO KLUB BALKAN</h1>
        <p style={{ color: "var(--gold)", marginBottom: "25px", marginTop: "8px" }}>{t.sub}</p>

        <form onSubmit={handleSubmit}>
          <label style={{ display: "block", textAlign: "left", fontSize: "0.8rem", color: "#aaa", marginBottom: "5px" }}>
            {t.num}
          </label>
          <input
            type="text"
            placeholder="123456"
            value={num}
            onChange={(e) => setNum(e.target.value)}
            required
          />

          <label style={{ display: "block", textAlign: "left", fontSize: "0.8rem", color: "#aaa", marginBottom: "5px" }}>
            {t.pw}
          </label>
          <input
            type="password"
            placeholder="******"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            required
          />

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? "..." : t.btn}
          </button>
        </form>

        <div style={{ marginTop: "20px", fontSize: "0.9rem" }}>
          <span style={{ color: "#aaa" }}>{t.foot} </span>
          <a
            href="/"
            onClick={(e) => { e.preventDefault(); navigate("/"); }}
            style={{ color: "var(--gold)", textDecoration: "none" }}
          >
            {t.reg}
          </a>
        </div>
      </div>
    </div>
  );
}
