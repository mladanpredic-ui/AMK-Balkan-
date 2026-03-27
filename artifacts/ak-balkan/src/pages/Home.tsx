import { useState } from "react";
import { useLocation } from "wouter";
import { txt } from "@/lib/translations";

const packages = [
  {
    id: "Moto",
    price: "39",
    features: [
      "Srbija + Evropa",
      "Šlep do 50km",
      "Popravka na licu mesta",
      "Smeštaj (1 noć)",
    ],
    gold: false,
  },
  {
    id: "Auto",
    price: "89",
    features: [
      "Srbija + Evropa",
      "Šlep do 200km",
      "Popravka na licu mesta",
      "Zamensko vozilo (2 dana)",
      "Smeštaj (2 noći)",
    ],
    gold: false,
  },
  {
    id: "Premium",
    price: "159",
    features: [
      "Neograničen šlep",
      "Srbija + Evropa + Balkan",
      "Zamensko vozilo (5 dana)",
      "Smeštaj (5 noći)",
      "Povratak vozila kući",
    ],
    gold: true,
  },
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
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="pkg-card"
              onClick={() =>
                navigate(`/register?pkg=${pkg.id}&lang=${lang}`)
              }
            >
              <div className="pkg-badge">{pkg.id.toUpperCase()}</div>
              <div className="pkg-price">
                {pkg.price}€<span>/god.</span>
              </div>
              <ul className="pkg-features">
                {pkg.features.map((f, i) => (
                  <li key={i}>{f}</li>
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
            style={{
              color: "var(--gold)",
              fontWeight: "bold",
              textDecoration: "none",
            }}
          >
            {t.login}
          </a>
        </div>
      </section>
    </>
  );
}
