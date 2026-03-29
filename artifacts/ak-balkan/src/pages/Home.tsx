import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { txt } from "@/lib/translations";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

const allFeatures: Record<string, string[][]> = {
  sr: [
    ["Srbija + Evropa", "Šlep do 50km", "Popravka na licu mesta", "Smeštaj (1 noć)"],
    ["Srbija + Evropa", "Šlep do 200km", "Popravka na licu mesta", "Zamensko vozilo (2 dana)", "Smeštaj (2 noći)"],
    ["Neograničen šlep", "Srbija + Evropa + Balkan", "Zamensko vozilo (5 dana)", "Smeštaj (5 noći)", "Povratak vozila kući"],
  ],
  de: [
    ["Serbien + Europa", "Abschleppen bis 50km", "Reparatur vor Ort", "Unterkunft (1 Nacht)"],
    ["Serbien + Europa", "Abschleppen bis 200km", "Reparatur vor Ort", "Ersatzfahrzeug (2 Tage)", "Unterkunft (2 Nächte)"],
    ["Unbegrenztes Abschleppen", "Serbien + Europa + Balkan", "Ersatzfahrzeug (5 Tage)", "Unterkunft (5 Nächte)", "Rücktransport des Fahrzeugs"],
  ],
  en: [
    ["Serbia + Europe", "Towing up to 50km", "On-site repair", "Accommodation (1 night)"],
    ["Serbia + Europe", "Towing up to 200km", "On-site repair", "Replacement vehicle (2 days)", "Accommodation (2 nights)"],
    ["Unlimited towing", "Serbia + Europe + Balkans", "Replacement vehicle (5 days)", "Accommodation (5 nights)", "Vehicle return home"],
  ],
  fr: [
    ["Serbie + Europe", "Remorquage jusqu'à 50km", "Réparation sur place", "Hébergement (1 nuit)"],
    ["Serbie + Europe", "Remorquage jusqu'à 200km", "Réparation sur place", "Véhicule de remplacement (2 jours)", "Hébergement (2 nuits)"],
    ["Remorquage illimité", "Serbie + Europe + Balkans", "Véhicule de remplacement (5 jours)", "Hébergement (5 nuits)", "Retour du véhicule"],
  ],
  ru: [
    ["Сербия + Европа", "Буксировка до 50км", "Ремонт на месте", "Проживание (1 ночь)"],
    ["Сербия + Европа", "Буксировка до 200км", "Ремонт на месте", "Замена авто (2 дня)", "Проживание (2 ночи)"],
    ["Неограниченная буксировка", "Сербия + Европа + Балканы", "Замена авто (5 дней)", "Проживание (5 ночей)", "Возврат авто домой"],
  ],
};

const periodLabel: Record<string, string> = {
  sr: "/god.", de: "/Jahr", en: "/year", fr: "/an", ru: "/год",
};

const packages = [
  { id: "Moto", price: "4.200", currency: "RSD", gold: false },
  { id: "Auto", price: "9.000", currency: "RSD", gold: false },
  { id: "Premium", price: "14.000", currency: "RSD", gold: true },
];

const langOptions = [
  { code: "sr", label: "SR 🇷🇸" },
  { code: "de", label: "DE 🇩🇪" },
  { code: "en", label: "EN 🇬🇧" },
  { code: "fr", label: "FR 🇫🇷" },
  { code: "ru", label: "RU 🇷🇺" },
];

export interface PartnerCard {
  name: string;
  category: string;
  discount: string;
  icon: string;
  desc: string;
  color: string;
  accent: string;
}

export const DEFAULT_PARTNERS: PartnerCard[] = [
  {
    name: "GRAWE SRBIJA",
    category: "Versicherung / Osiguranje",
    discount: "15%",
    icon: "🛡️",
    desc: "Sonderkonditionen auf alle GRAWE Versicherungen — Kasko, Reise- und Lebensversicherung.",
    color: "#0d2137",
    accent: "#c5a059",
  },
  {
    name: "PLANETA GUMA",
    category: "Reifenservice / Gume",
    discount: "10%",
    icon: "🔄",
    desc: "Exklusiver Rabatt auf Reifen, Felgen, Montage und Auswuchten.",
    color: "#1a2a1a",
    accent: "#27ae60",
  },
  {
    name: "AE MITROVIC",
    category: "Chiptuning",
    discount: "10%",
    icon: "⚡",
    desc: "Spezialrabatt auf Chiptuning, Motoroptimierung und Leistungssteigerung.",
    color: "#2a1500",
    accent: "#e67e22",
  },
  {
    name: "VILJUSKARI ADAMOVIC",
    category: "Stapler-Verleih / Renta viljuškara",
    discount: "10%",
    icon: "🏗️",
    desc: "Vergünstigter Verleih von Gabelstaplern und Hubfahrzeugen für Mitglieder.",
    color: "#1a1a2a",
    accent: "#8e44ad",
  },
  {
    name: "CARVERTICAL",
    category: "Fahrzeughistorie / Istorija vozila",
    discount: "10%",
    icon: "🔍",
    desc: "Rabatt auf detaillierte Fahrzeughistorie-Berichte — Unfälle, km-Stand, Vorbesitzer.",
    color: "#0d1f2d",
    accent: "#3498db",
  },
  {
    name: "",
    category: "",
    discount: "",
    icon: "➕",
    desc: "",
    color: "#1a1a1a",
    accent: "#888",
  },
];

export default function Home() {
  const search = useSearch();
  const urlLang = new URLSearchParams(search).get("lang") || "sr";
  const [lang, setLang] = useState(urlLang);
  const [, navigate] = useLocation();
  const [partners, setPartners] = useState<PartnerCard[]>(DEFAULT_PARTNERS);

  useEffect(() => {
    getDoc(doc(db, "config", "partnerCards")).then((snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (Array.isArray(data.items) && data.items.length > 0) {
          setPartners(data.items);
        }
      }
    }).catch(() => {});
  }, []);

  const t = txt[lang] || txt.sr;
  const features = allFeatures[lang] || allFeatures.sr;
  const period = periodLabel[lang] || "/god.";

  return (
    <>
      <header className="site-header">
        <div className="header-layout">

          {/* LEFT — vertical language switcher */}
          <nav className="lang-nav-v">
            {langOptions.map((l) => (
              <button
                key={l.code}
                className={`l-btn-v${lang === l.code ? " active" : ""}`}
                onClick={() => setLang(l.code)}
              >
                {l.label}
              </button>
            ))}
          </nav>

          {/* CENTER — brand */}
          <div className="header-center">
            <h1 className="hero-title">AUTO MOTO KLUB BALKAN</h1>
            <img src="/logo.png" alt="Auto Moto Klub Balkan" className="main-logo" />
            <p className="motto-text">{t.desc}</p>
          </div>

          {/* RIGHT — member login */}
          <div className="header-right">
            <button
              className="header-login-btn"
              onClick={() => navigate(`/prijava?lang=${lang}`)}
            >
              <span className="header-login-icon">🔑</span>
              <span className="header-login-label">
                <span style={{ display: "block", fontSize: "0.6rem", opacity: 0.7, letterSpacing: "0.5px", fontWeight: 400 }}>{t.loginSub}</span>
                {t.login}
              </span>
            </button>
          </div>

        </div>
      </header>

      <section className="package-section">
        <h2 className="section-title">{t.title}</h2>
        <div className="package-grid">
          {packages.map((pkg, i) => (
            <div key={pkg.id} className="pkg-card" onClick={() => navigate(`/registracija?pkg=${pkg.id}&lang=${lang}`)}>
              <div className="pkg-badge">{pkg.id.toUpperCase()}</div>
              <div className="pkg-price">{pkg.price}<span className="pkg-currency">{pkg.currency}</span><span>{period}</span></div>
              <ul className="pkg-features">
                {(features[i] || []).map((f, j) => <li key={j}>{f}</li>)}
              </ul>
              <button className={`btn-select${pkg.gold ? " gold" : ""}`}>{t.select}</button>
            </div>
          ))}
        </div>
      </section>

      <section className="partners-section">
        <div className="partners-header">
          <h2 className="section-title">{t.partnersTitle}</h2>
          <p className="partners-desc">{t.partnersDesc}</p>
        </div>
        <div className="partners-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
          {partners.filter(p => p.name).map((p, i) => (
            <div key={i} className="partner-card">
              <div className="partner-top" style={{ borderColor: p.accent }}>
                <span className="partner-icon">{p.icon}</span>
                <div className="partner-badge" style={{ color: p.accent, borderColor: p.accent }}>
                  {t.partnerBadge}
                </div>
              </div>
              <div className="partner-body">
                <h3 className="partner-name">{p.name}</h3>
                {p.category && <span className="partner-category">{p.category}</span>}
                {p.discount && (
                  <div className="partner-discount" style={{ color: p.accent }}>
                    <span className="discount-label">{t.discount}</span>
                    <span className="discount-value">{p.discount}</span>
                  </div>
                )}
                {p.desc && <p className="partner-desc">{p.desc}</p>}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PORTALS */}
      <section className="portals-section">
        <h3 className="portals-title">{t.portalTitle}</h3>
        <div className="portals-grid">

          <button className="portal-card" onClick={() => navigate("/partner")}>
            <span className="portal-icon">🔧</span>
            <strong className="portal-name">{t.portalPartnerName}</strong>
            <span className="portal-sub">{t.portalPartnerSub}</span>
            <span className="portal-arrow">→</span>
          </button>

          <button className="portal-card" onClick={() => navigate("/pomocnaputu")}>
            <span className="portal-icon">🚗</span>
            <strong className="portal-name">{t.portalDriverName}</strong>
            <span className="portal-sub">{t.portalDriverSub}</span>
            <span className="portal-arrow">→</span>
          </button>

          <button className="portal-card" onClick={() => navigate("/agenten")}>
            <span className="portal-icon">👔</span>
            <strong className="portal-name">{t.portalAgentName}</strong>
            <span className="portal-sub">{t.portalAgentSub}</span>
            <span className="portal-arrow">→</span>
          </button>

        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-links">
          <a href={`/agb?lang=${lang}`} onClick={e => { e.preventDefault(); navigate(`/agb?lang=${lang}`); }}>AGB / Uslovi</a>
          <span className="footer-sep">·</span>
          <a href={`/agb?lang=${lang}`} onClick={e => { e.preventDefault(); navigate(`/agb?lang=${lang}`); }}>Datenschutz / Privatnost</a>
          <span className="footer-sep">·</span>
          <span>Kontakt: info@akbalkan.rs</span>
          <span className="footer-sep">·</span>
          <span>SOS: +381 11 000 0000</span>
        </div>
        <p className="footer-copy">
          © {new Date().getFullYear()} Auto Moto Klub Balkan · Beograd, Republika Srbija<br />
          <small>Registrovano preduzeće · PIB / USt-IdNr. na zahtev</small>
        </p>
      </footer>
    </>
  );
}
