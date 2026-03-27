import { useState } from "react";
import { useLocation } from "wouter";
import { txt } from "@/lib/translations";

const packageData: Record<string, { id: string; price: string; gold: boolean; label: Record<string, string>; features: Record<string, string[]>; period: Record<string, string> }[]> = {
  sr: [
    { id: "Moto", price: "39", gold: false, label: { sr: "MOTO", de: "MOTO", en: "MOTO", fr: "MOTO", ru: "МОТО" }, features: { sr: ["Srbija + Evropa", "Šlep do 50km", "Popravka na licu mesta", "Smeštaj (1 noć)"] }, period: { sr: "/god.", de: "/J.", en: "/yr.", fr: "/an", ru: "/год" } },
    { id: "Auto", price: "89", gold: false, label: { sr: "AUTO", de: "AUTO", en: "AUTO", fr: "AUTO", ru: "АВТО" }, features: { sr: ["Srbija + Evropa", "Šlep do 200km", "Popravka na licu mesta", "Zamensko vozilo (2 dana)", "Smeštaj (2 noći)"] }, period: { sr: "/god.", de: "/J.", en: "/yr.", fr: "/an", ru: "/год" } },
    { id: "Premium", price: "159", gold: true, label: { sr: "PREMIUM", de: "PREMIUM", en: "PREMIUM", fr: "PREMIUM", ru: "ПРЕМИУМ" }, features: { sr: ["Neograničen šlep", "Srbija + Evropa + Balkan", "Zamensko vozilo (5 dana)", "Smeštaj (5 noći)", "Povratak vozila kući"] }, period: { sr: "/god.", de: "/J.", en: "/yr.", fr: "/an", ru: "/год" } },
  ],
};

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
        <img src="/logo.png" alt="AK Balkan" className="main-logo" />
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
    </>
  );
}
