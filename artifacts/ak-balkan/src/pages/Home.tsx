import { useState } from "react";
import { useLocation } from "wouter";
import { txt } from "@/lib/translations";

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
  sr: "/god.",
  de: "/Jahr",
  en: "/year",
  fr: "/an",
  ru: "/год",
};

const packages = [
  { id: "Moto", price: "39", gold: false },
  { id: "Auto", price: "89", gold: false },
  { id: "Premium", price: "159", gold: true },
];

const langOptions = [
  { code: "sr", label: "SR 🇷🇸" },
  { code: "de", label: "DE 🇩🇪" },
  { code: "en", label: "EN 🇬🇧" },
  { code: "fr", label: "FR 🇫🇷" },
  { code: "ru", label: "RU 🇷🇺" },
];

const partners = [
  {
    name: "GRAWE Serbia",
    category: { sr: "Osiguranje", de: "Versicherung", en: "Insurance", fr: "Assurance", ru: "Страхование" },
    discount: "15%",
    icon: "🛡️",
    desc: {
      sr: "Popust na sve vrste osiguranja – auto kasko, putno i životno osiguranje.",
      de: "Rabatt auf alle Versicherungen – Kfz-Vollkasko, Reise- und Lebensversicherung.",
      en: "Discount on all insurance types – car, travel and life insurance.",
      fr: "Réduction sur toutes les assurances – auto, voyage et vie.",
      ru: "Скидка на все виды страхования – авто, путешествия и жизнь.",
    },
    color: "#1a3a5c",
    accent: "#c5a059",
  },
  {
    name: "KEmoimpex",
    category: { sr: "Auto delovi & oprema", de: "Autoteile & Zubehör", en: "Car parts & accessories", fr: "Pièces & accessoires", ru: "Запчасти и аксессуары" },
    discount: "10%",
    icon: "🔧",
    desc: {
      sr: "Specijalni popust na auto delove, ulja, gume i opremu za vozilo.",
      de: "Sonderrabatt auf Autoteile, Öle, Reifen und Fahrzeugzubehör.",
      en: "Special discount on car parts, oils, tyres and vehicle accessories.",
      fr: "Réduction spéciale sur les pièces, huiles, pneus et accessoires.",
      ru: "Специальная скидка на запчасти, масла, шины и аксессуары.",
    },
    color: "#1a2a1a",
    accent: "#5cb85c",
  },
  {
    name: "Balkan Tuning",
    category: { sr: "Tuning & styling", de: "Tuning & Styling", en: "Tuning & styling", fr: "Tuning & style", ru: "Тюнинг и стайлинг" },
    discount: "12%",
    icon: "🏎️",
    desc: {
      sr: "Ekskluzivni popust na body kit, felne, sportske ispušne sisteme i sve tuning usluge.",
      de: "Exklusiver Rabatt auf Body-Kit, Felgen, Sportauspuff und alle Tuning-Leistungen.",
      en: "Exclusive discount on body kits, alloy wheels, sport exhaust and all tuning services.",
      fr: "Réduction exclusive sur les body kits, jantes, échappement sport et tous les services tuning.",
      ru: "Эксклюзивная скидка на обвесы, диски, спортивный выхлоп и тюнинг.",
    },
    color: "#2a1a1a",
    accent: "#c0392b",
  },
  {
    name: "EuroAuto Servis",
    category: { sr: "Auto servis", de: "Kfz-Werkstatt", en: "Auto service", fr: "Garage auto", ru: "Автосервис" },
    discount: "20%",
    icon: "🔩",
    desc: {
      sr: "Popust na redovni servis, tehnički pregled, balansiranje i zamenu guma.",
      de: "Rabatt auf Inspektion, Hauptuntersuchung, Wuchten und Reifenwechsel.",
      en: "Discount on regular service, technical inspection, balancing and tyre change.",
      fr: "Réduction sur l'entretien, le contrôle technique, l'équilibrage et le changement de pneus.",
      ru: "Скидка на ТО, техосмотр, балансировку и замену шин.",
    },
    color: "#1a1a2a",
    accent: "#8e44ad",
  },
];

export default function Home() {
  const [lang, setLang] = useState("sr");
  const [, navigate] = useLocation();

  const t = txt[lang] || txt.sr;
  const features = allFeatures[lang] || allFeatures.sr;
  const period = periodLabel[lang] || "/god.";

  return (
    <>
      <header className="site-header">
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
        <img src="/logo.png" alt="Auto Moto Klub Balkan" className="main-logo" />
        <h1>{t.welcome}</h1>
        <p className="motto-text">{t.desc}</p>
      </header>

      <section className="package-section">
        <h2 className="section-title">{t.title}</h2>
        <div className="package-grid">
          {packages.map((pkg, i) => (
            <div
              key={pkg.id}
              className="pkg-card"
              onClick={() => navigate(`/register?pkg=${pkg.id}&lang=${lang}`)}
            >
              <div className="pkg-badge">{pkg.id.toUpperCase()}</div>
              <div className="pkg-price">
                {pkg.price}€<span>{period}</span>
              </div>
              <ul className="pkg-features">
                {(features[i] || []).map((f, j) => (
                  <li key={j}>{f}</li>
                ))}
              </ul>
              <button className={`btn-select${pkg.gold ? " gold" : ""}`}>
                {t.select}
              </button>
            </div>
          ))}
        </div>

        <div style={{ textAlign: "center", marginTop: "30px" }}>
          <a
            href="/login"
            onClick={(e) => {
              e.preventDefault();
              navigate("/login");
            }}
            style={{ color: "var(--gold)", fontWeight: "bold", textDecoration: "none" }}
          >
            {t.login}
          </a>
        </div>
      </section>

      <section className="partners-section">
        <div className="partners-header">
          <h2 className="section-title">{t.partnersTitle}</h2>
          <p className="partners-desc">{t.partnersDesc}</p>
        </div>
        <div className="partners-grid">
          {partners.map((p) => (
            <div key={p.name} className="partner-card">
              <div className="partner-top" style={{ borderColor: p.accent }}>
                <span className="partner-icon">{p.icon}</span>
                <div className="partner-badge" style={{ color: p.accent, borderColor: p.accent }}>
                  {t.partnerBadge}
                </div>
              </div>
              <div className="partner-body">
                <h3 className="partner-name">{p.name}</h3>
                <span className="partner-category">
                  {p.category[lang as keyof typeof p.category] || p.category.en}
                </span>
                <div className="partner-discount" style={{ color: p.accent }}>
                  <span className="discount-label">{t.discount}</span>
                  <span className="discount-value">{p.discount}</span>
                </div>
                <p className="partner-desc">
                  {p.desc[lang as keyof typeof p.desc] || p.desc.en}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <p>© {new Date().getFullYear()} Auto Moto Klub Balkan</p>
      </footer>
    </>
  );
}
