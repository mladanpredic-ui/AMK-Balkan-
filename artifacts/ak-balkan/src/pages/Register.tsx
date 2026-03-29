import { useState } from "react";
import { useLocation, useSearch } from "wouter";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { txt } from "@/lib/translations";
import { langOptions, flagUrl } from "@/lib/langOptions";

const PKG_PRICES: Record<string, number> = {
  Moto: 4200,
  Auto: 9000,
  Premium: 14000,
};

export default function Register() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const [, navigate] = useLocation();

  const [lang, setLang] = useState(params.get("lang") || "sr");
  const [pkg, setPkg] = useState(params.get("pkg") || "Auto");
  const agentSalesId = params.get("agent") || "";
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fn: "",
    ln: "",
    em: "",
    lp: "",
    pw: "",
    pw2: "",
    cl: "sr",
    agb: false,
    grawe: false,
  });
  const [pwError, setPwError] = useState("");

  const t = txt[lang] || txt.sr;

  const basePrice = PKG_PRICES[pkg] || 9000;
  const finalPrice = form.grawe ? Math.round(basePrice * 0.9) : basePrice;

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
    if (form.pw !== form.pw2) {
      setPwError("Passwörter stimmen nicht überein.");
      return;
    }
    setPwError("");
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
        isGraweCustomer: form.grawe,
        finalPrice: finalPrice,
        basePrice: basePrice,
        ...(agentSalesId ? { agentSalesId } : {}),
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
              style={{ display: "flex", alignItems: "center", gap: 5 }}
            >
              <img src={flagUrl(l.flag)} alt={l.label} width="20" height="15" style={{ borderRadius: 2 }} />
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
          <input id="pw2" type="password" placeholder={t.pw2 || "Passwort bestätigen"} value={form.pw2} onChange={(e) => { handleChange(e); setPwError(""); }} required minLength={6} />
          {pwError && <p style={{ color: "#e63946", fontSize: "0.8rem", marginTop: "-6px", marginBottom: "8px" }}>{pwError}</p>}

          {agentSalesId && (
            <div style={{ background: "rgba(197,160,89,0.1)", border: "1px solid rgba(197,160,89,0.4)", borderRadius: 8, padding: "8px 14px", marginBottom: 4, fontSize: "0.8rem", color: "var(--gold)" }}>
              👔 Empfohlen von Agent / Empfehlung: <strong>{agentSalesId}</strong>
            </div>
          )}
          <label>Paket:</label>
          <select value={pkg} onChange={(e) => setPkg(e.target.value)}>
            <option value="Moto">MOTO (4.200 RSD)</option>
            <option value="Auto">AUTO (9.000 RSD)</option>
            <option value="Premium">PREMIUM (14.000 RSD)</option>
          </select>

          <label id="l-lng">{t.lng}</label>
          <select id="cl" value={form.cl} onChange={handleChange}>
            <option value="sr">Samo Srpski</option>
            <option value="de">Srpski + Deutsch</option>
            <option value="en">Srpski + English</option>
            <option value="fr">Srpski + Français</option>
            <option value="ru">Srpski + Русский</option>
          </select>

          {/* GRAWE Discount Block */}
          <div style={{
            margin: "14px 0",
            padding: "14px 16px",
            background: form.grawe ? "rgba(197,160,89,0.12)" : "rgba(255,255,255,0.04)",
            border: form.grawe ? "1px solid rgba(197,160,89,0.6)" : "1px solid rgba(255,255,255,0.12)",
            borderRadius: "10px",
            transition: "all 0.3s",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}
              onClick={() => setForm(prev => ({ ...prev, grawe: !prev.grawe }))}>
              <div style={{
                width: "20px", height: "20px", borderRadius: "4px", flexShrink: 0,
                border: "2px solid #c5a059",
                background: form.grawe ? "#c5a059" : "transparent",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.2s",
              }}>
                {form.grawe && <span style={{ color: "#092e54", fontWeight: "bold", fontSize: "13px" }}>✓</span>}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/GRAWE_Logo.svg/200px-GRAWE_Logo.svg.png"
                  alt="GRAWE"
                  style={{ height: "20px", objectFit: "contain", filter: "brightness(0) invert(1)", opacity: 0.85 }}
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
                <span style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.85rem" }}>{t.graweLabel}</span>
              </div>
            </div>

            {form.grawe && (
              <div style={{ marginTop: "12px", paddingTop: "12px", borderTop: "1px solid rgba(197,160,89,0.3)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ color: "#c5a059", fontWeight: "700", fontSize: "0.82rem", letterSpacing: "0.5px" }}>
                    🎉 {t.graweDiscount}
                  </span>
                </div>
                <div style={{ marginTop: "8px", display: "flex", alignItems: "baseline", gap: "10px" }}>
                  <span style={{ color: "rgba(255,255,255,0.35)", textDecoration: "line-through", fontSize: "0.9rem" }}>
                    {basePrice.toLocaleString("de-DE")} RSD
                  </span>
                  <span style={{ color: "#c5a059", fontWeight: "800", fontSize: "1.3rem" }}>
                    {finalPrice.toLocaleString("de-DE")} RSD
                  </span>
                  <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.75rem" }}>/ {t.grawePrice}</span>
                </div>
              </div>
            )}
          </div>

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
