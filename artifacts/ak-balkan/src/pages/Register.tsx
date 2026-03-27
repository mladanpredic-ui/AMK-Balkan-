import { useState } from "react";
import { useLocation, useSearch } from "wouter";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { txt } from "@/lib/translations";

const langOptions = [
  { code: "sr", label: "SR 🇷🇸" },
  { code: "de", label: "DE 🇩🇪" },
  { code: "en", label: "EN 🇬🇧" },
  { code: "fr", label: "FR 🇫🇷" },
  { code: "ru", label: "RU 🇷🇺" },
];

export default function Register() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const [, navigate] = useLocation();

  const [lang, setLang] = useState(params.get("lang") || "sr");
  const [pkg, setPkg] = useState(params.get("pkg") || "Auto");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fn: "",
    ln: "",
    em: "",
    lp: "",
    pw: "",
    cl: "sr",
    agb: false,
  });

  const t = txt[lang] || txt.sr;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const target = e.target as HTMLInputElement;
    setForm((prev) => ({
      ...prev,
      [target.id]: target.type === "checkbox" ? target.checked : target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.agb) return;
    setLoading(true);

    const id = Math.floor(100000 + Math.random() * 900000).toString();
    try {
      await addDoc(collection(db, "users"), {
        memberID: id,
        firstName: form.fn,
        lastName: form.ln,
        email: form.em,
        licensePlate: form.lp,
        password: form.pw,
        package: pkg,
        lang: form.cl,
        status: "čeka_uplatu",
        createdAt: serverTimestamp(),
      });
      navigate(
        `/vertrag?id=${id}&fn=${encodeURIComponent(form.fn)}&ln=${encodeURIComponent(form.ln)}&lp=${encodeURIComponent(form.lp)}&pk=${encodeURIComponent(pkg)}&lg=${form.cl}`
      );
    } catch (err) {
      alert("Greška pri registraciji. Pokušajte ponovo.");
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div className="reg-card" style={{ width: "100%" }}>
        <div className="lang-nav">
          {langOptions.map((l) => (
            <button
              key={l.code}
              className={`l-btn${lang === l.code ? " active" : ""}`}
              onClick={() => setLang(l.code)}
            >
              {l.label}
            </button>
          ))}
        </div>

        <h2>{t.regTitle}</h2>

        <form onSubmit={handleSubmit}>
          <input id="fn" placeholder={t.fn} value={form.fn} onChange={handleChange} required />
          <input id="ln" placeholder={t.ln} value={form.ln} onChange={handleChange} required />
          <input id="em" type="email" placeholder={t.em} value={form.em} onChange={handleChange} required />
          <input id="lp" placeholder={t.lp} value={form.lp} onChange={handleChange} required />
          <input id="pw" type="password" placeholder={t.pw} value={form.pw} onChange={handleChange} required minLength={6} />

          <label>Paket:</label>
          <select value={pkg} onChange={(e) => setPkg(e.target.value)}>
            <option value="Moto">MOTO (39€)</option>
            <option value="Auto">AUTO (89€)</option>
            <option value="Premium">PREMIUM (159€)</option>
          </select>

          <label id="l-lng">{t.lng}</label>
          <select id="cl" value={form.cl} onChange={handleChange}>
            <option value="sr">Samo Srpski</option>
            <option value="de">Srpski + Deutsch</option>
            <option value="en">Srpski + English</option>
            <option value="fr">Srpski + Français</option>
            <option value="ru">Srpski + Русский</option>
          </select>

          <div className="agb-row">
            <input type="checkbox" id="agb" checked={form.agb} onChange={handleChange} required />
            <label htmlFor="agb">{t.agb}</label>
          </div>

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? "..." : t.btnSub}
          </button>
          <button type="button" className="btn-back" onClick={() => navigate("/")}>
            {t.back}
          </button>
        </form>
      </div>
    </div>
  );
}
