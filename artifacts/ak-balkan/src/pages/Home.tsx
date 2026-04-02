import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { txt } from "@/lib/translations";
import { langOptions, flagUrl } from "@/lib/langOptions";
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

export interface PartnerCard {
  name: string;
  category: string;
  discount: string;
  icon: string;
  desc: string;
  color: string;
  accent: string;
}

const DEFAULT_PARTNERS_BY_LANG: Record<string, PartnerCard[]> = {
  de: [
    { name: "GRAWE SRBIJA", category: "Versicherung", discount: "15%", icon: "🛡️", desc: "Sonderkonditionen auf alle GRAWE Versicherungen — Kasko, Reise- und Lebensversicherung.", color: "#0d2137", accent: "#c5a059" },
    { name: "PLANETA GUMA", category: "Reifenservice", discount: "10%", icon: "🔄", desc: "Exklusiver Rabatt auf Reifen, Felgen, Montage und Auswuchten.", color: "#1a2a1a", accent: "#27ae60" },
    { name: "AE MITROVIC", category: "Chiptuning", discount: "10%", icon: "⚡", desc: "Spezialrabatt auf Chiptuning, Motoroptimierung und Leistungssteigerung.", color: "#2a1500", accent: "#e67e22" },
    { name: "VILJUSKARI ADAMOVIC", category: "Stapler-Verleih", discount: "10%", icon: "🏗️", desc: "Vergünstigter Verleih von Gabelstaplern und Hubfahrzeugen für Mitglieder.", color: "#1a1a2a", accent: "#8e44ad" },
    { name: "CARVERTICAL", category: "Fahrzeughistorie", discount: "10%", icon: "🔍", desc: "Rabatt auf detaillierte Fahrzeughistorie-Berichte — Unfälle, km-Stand, Vorbesitzer.", color: "#0d1f2d", accent: "#3498db" },
    { name: "", category: "", discount: "", icon: "➕", desc: "", color: "#1a1a1a", accent: "#888" },
  ],
  en: [
    { name: "GRAWE SRBIJA", category: "Insurance", discount: "15%", icon: "🛡️", desc: "Special conditions on all GRAWE insurance — comprehensive, travel and life insurance.", color: "#0d2137", accent: "#c5a059" },
    { name: "PLANETA GUMA", category: "Tire Service", discount: "10%", icon: "🔄", desc: "Exclusive discount on tires, rims, fitting and balancing.", color: "#1a2a1a", accent: "#27ae60" },
    { name: "AE MITROVIC", category: "Chip Tuning", discount: "10%", icon: "⚡", desc: "Special discount on chip tuning, engine optimization and performance upgrades.", color: "#2a1500", accent: "#e67e22" },
    { name: "VILJUSKARI ADAMOVIC", category: "Forklift Rental", discount: "10%", icon: "🏗️", desc: "Discounted rental of forklifts and lifting vehicles for members.", color: "#1a1a2a", accent: "#8e44ad" },
    { name: "CARVERTICAL", category: "Vehicle History", discount: "10%", icon: "🔍", desc: "Discount on detailed vehicle history reports — accidents, mileage, previous owners.", color: "#0d1f2d", accent: "#3498db" },
    { name: "", category: "", discount: "", icon: "➕", desc: "", color: "#1a1a1a", accent: "#888" },
  ],
  sr: [
    { name: "GRAWE SRBIJA", category: "Osiguranje", discount: "15%", icon: "🛡️", desc: "Posebni uslovi na sva GRAWE osiguranja — kasko, putno i životno osiguranje.", color: "#0d2137", accent: "#c5a059" },
    { name: "PLANETA GUMA", category: "Servis guma", discount: "10%", icon: "🔄", desc: "Ekskluzivni popust na gume, felne, montažu i balansiranje.", color: "#1a2a1a", accent: "#27ae60" },
    { name: "AE MITROVIC", category: "Čipovanje", discount: "10%", icon: "⚡", desc: "Poseban popust na čipovanje, optimizaciju motora i povećanje performansi.", color: "#2a1500", accent: "#e67e22" },
    { name: "VILJUSKARI ADAMOVIC", category: "Renta viljuškara", discount: "10%", icon: "🏗️", desc: "Povlašćen zakup viljuškara i podiznih vozila za članove.", color: "#1a1a2a", accent: "#8e44ad" },
    { name: "CARVERTICAL", category: "Istorija vozila", discount: "10%", icon: "🔍", desc: "Popust na detaljne izveštaje o istoriji vozila — nezgode, kilometraža, prethodni vlasnici.", color: "#0d1f2d", accent: "#3498db" },
    { name: "", category: "", discount: "", icon: "➕", desc: "", color: "#1a1a1a", accent: "#888" },
  ],
  fr: [
    { name: "GRAWE SRBIJA", category: "Assurance", discount: "15%", icon: "🛡️", desc: "Conditions spéciales sur toutes les assurances GRAWE — auto, voyage et vie.", color: "#0d2137", accent: "#c5a059" },
    { name: "PLANETA GUMA", category: "Service pneus", discount: "10%", icon: "🔄", desc: "Remise exclusive sur pneus, jantes, montage et équilibrage.", color: "#1a2a1a", accent: "#27ae60" },
    { name: "AE MITROVIC", category: "Reprogrammation", discount: "10%", icon: "⚡", desc: "Remise spéciale sur la reprogrammation moteur et l'optimisation des performances.", color: "#2a1500", accent: "#e67e22" },
    { name: "VILJUSKARI ADAMOVIC", category: "Location de chariots", discount: "10%", icon: "🏗️", desc: "Location à tarif réduit de chariots élévateurs pour les membres.", color: "#1a1a2a", accent: "#8e44ad" },
    { name: "CARVERTICAL", category: "Historique véhicule", discount: "10%", icon: "🔍", desc: "Réduction sur les rapports détaillés d'historique véhicule — accidents, kilométrage, propriétaires.", color: "#0d1f2d", accent: "#3498db" },
    { name: "", category: "", discount: "", icon: "➕", desc: "", color: "#1a1a1a", accent: "#888" },
  ],
  ru: [
    { name: "GRAWE SRBIJA", category: "Страхование", discount: "15%", icon: "🛡️", desc: "Специальные условия на все страховки GRAWE — каско, путешествия и жизнь.", color: "#0d2137", accent: "#c5a059" },
    { name: "PLANETA GUMA", category: "Шиномонтаж", discount: "10%", icon: "🔄", desc: "Эксклюзивная скидка на шины, диски, монтаж и балансировку.", color: "#1a2a1a", accent: "#27ae60" },
    { name: "AE MITROVIC", category: "Чиптюнинг", discount: "10%", icon: "⚡", desc: "Специальная скидка на чиптюнинг, оптимизацию двигателя и повышение мощности.", color: "#2a1500", accent: "#e67e22" },
    { name: "VILJUSKARI ADAMOVIC", category: "Аренда погрузчиков", discount: "10%", icon: "🏗️", desc: "Льготная аренда погрузчиков и подъёмной техники для членов клуба.", color: "#1a1a2a", accent: "#8e44ad" },
    { name: "CARVERTICAL", category: "История автомобиля", discount: "10%", icon: "🔍", desc: "Скидка на подробные отчёты об истории авто — аварии, пробег, предыдущие владельцы.", color: "#0d1f2d", accent: "#3498db" },
    { name: "", category: "", discount: "", icon: "➕", desc: "", color: "#1a1a1a", accent: "#888" },
  ],
};

export const DEFAULT_PARTNERS: PartnerCard[] = DEFAULT_PARTNERS_BY_LANG.de;

export default function Home() {
  const search = useSearch();
  const urlLang = new URLSearchParams(search).get("lang") || "sr";
  const [lang, setLang] = useState(urlLang);
  const [, navigate] = useLocation();
  const [firebasePartners, setFirebasePartners] = useState<PartnerCard[] | null>(null);

  useEffect(() => {
    getDoc(doc(db, "config", "partnerCards")).then((snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (Array.isArray(data.items) && data.items.length > 0) {
          setFirebasePartners(data.items);
        }
      }
    }).catch(() => {});
  }, []);

  const partners = firebasePartners ?? (DEFAULT_PARTNERS_BY_LANG[lang] || DEFAULT_PARTNERS_BY_LANG.de);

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
                <img src={flagUrl(l.flag)} alt={l.label} width="22" height="16" style={{ borderRadius: 2, display: "block" }} />
                <span>{l.label}</span>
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
              <span className="header-login-label">
                <span style={{ display: "block", fontSize: "0.62rem", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", opacity: 1 }}>{t.loginSub}</span>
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
