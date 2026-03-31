import { useSearch } from "wouter";

const translations: Record<string, string> = {
  de: "<h4 style='color:#092e54'>DEUTSCH</h4><p>Diese Vereinbarung bestätigt die Mitgliedschaft im Auto Klub Balkan. Das Mitglied hat Anspruch auf Pannenhilfe gemäß dem gewählten Paket für 12 Monate ab Aktivierung (Zahlung). Die Freischaltung erfolgt innerhalb von 24 Stunden nach Zahlungseingang.</p>",
  en: "<h4 style='color:#092e54'>ENGLISH</h4><p>This agreement confirms membership in Auto Klub Balkan. The member is entitled to roadside assistance according to the selected package for 12 months from activation. Account activation occurs within 24 hours after payment receipt.</p>",
  fr: "<h4 style='color:#092e54'>FRANÇAIS</h4><p>Cet accord confirme l'adhésion au Auto Klub Balkan. Le membre a droit à une assistance routière selon le forfait choisi pendant 12 mois à compter de l'activation.</p>",
  ru: "<h4 style='color:#092e54'>РУССКИЙ</h4><p>Настоящее соглашение подтверждает членство в Автоклубе Балкан. Участник имеет право на помощь на дороге в течение 12 месяцев.</p>",
};

const prices: Record<string, string> = {
  Moto: "39,00",
  Auto: "89,00",
  Premium: "159,00",
};

export default function Vertrag() {
  const search = useSearch();
  const params = new URLSearchParams(search);

  const id = params.get("id") || "";
  const fn = params.get("fn") || "";
  const ln = params.get("ln") || "";
  const pk = params.get("pk") || "";
  const lp = params.get("lp") || "";
  const lg = params.get("lg") || "sr";

  const price = prices[pk] || "0,00";

  return (
    <div style={{ background: "#f4f4f4", minHeight: "100vh", padding: "20px", fontFamily: "Montserrat, sans-serif" }}>
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <button
          onClick={() => window.print()}
          style={{
            background: "#092e54",
            color: "white",
            border: "none",
            padding: "14px 30px",
            borderRadius: "8px",
            fontWeight: "bold",
            cursor: "pointer",
            fontSize: "1rem",
          }}
          className="no-print"
        >
          🖨️ ŠTAMPAJ UGOVOR I UPLATNICU
        </button>
        <p style={{ fontSize: "12px", marginTop: "10px", color: "#666" }} className="no-print">
          Nakon štampe, uplatite iznos u pošti ili banci.
        </p>
      </div>

      <div className="paper">
        <div className="contract-header">
          <h2 style={{ color: "#092e54", margin: 0 }}>UGOVOR O ČLANSTVU</h2>
          <img src="/logo.png" alt="AMK Balkan" style={{ height: "50px" }} />
        </div>

        <div style={{ background: "#f9f9f9", padding: "20px", borderRadius: "8px", border: "1px solid #eee", marginBottom: "20px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", color: "#333" }}>
            <p><strong>Članski broj (ID):</strong> {id}</p>
            <p><strong>Paket:</strong> <b style={{ color: "#c5a059" }}>{pk}</b></p>
            <p><strong>Ime i Prezime:</strong> {fn} {ln}</p>
            <p><strong>Registarska oznaka:</strong> {lp}</p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "20px", marginTop: "20px" }}>
          <div style={{ flex: 1, fontSize: "11px", textAlign: "justify", lineHeight: 1.4, color: "#555" }}>
            <h4 style={{ color: "#092e54" }}>USLOVI (SR)</h4>
            <p>Ovaj ugovor potvrđuje članstvo u Auto Klubu Balkan. Član ima pravo na pomoć na putu u skladu sa odabranim paketom u trajanju od 12 meseci od momenta aktivacije (uplate). Aktivacija naloga se vrši u roku od 24h nakon prispeća uplate.</p>
            <p style={{ marginTop: "8px" }}><strong>Vaša obaveza:</strong> Uplatiti navedeni iznos putem priložene uplatnice. Vaš nalog će postati aktivan čim sredstva budu proknjižena.</p>
          </div>
          {translations[lg] && (
            <div
              style={{ flex: 1, fontSize: "11px", textAlign: "justify", lineHeight: 1.4, color: "#555" }}
              dangerouslySetInnerHTML={{ __html: translations[lg] }}
            />
          )}
        </div>

        <div style={{ marginTop: "40px", border: "2px dashed #000", padding: "20px", background: "#fffbe6", fontFamily: "Courier New, monospace" }}>
          <div style={{ fontWeight: "bold", borderBottom: "1px solid #000", marginBottom: "10px", paddingBottom: "5px" }}>
            NALOG ZA UPLATU (Uplatnica)
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
            <div style={{ border: "1px solid #000", padding: "5px", flex: 2, marginRight: "5px", minHeight: "40px" }}>
              <span style={{ fontSize: "9px", display: "block", fontWeight: "bold", textTransform: "uppercase" }}>Uplatilac</span>
              {fn} {ln}, {lp}
            </div>
            <div style={{ border: "1px solid #000", padding: "5px", flex: 1, marginRight: "5px", minHeight: "40px" }}>
              <span style={{ fontSize: "9px", display: "block", fontWeight: "bold", textTransform: "uppercase" }}>Šifra plaćanja</span>
              289
            </div>
            <div style={{ border: "1px solid #000", padding: "5px", flex: 1, minHeight: "40px" }}>
              <span style={{ fontSize: "9px", display: "block", fontWeight: "bold", textTransform: "uppercase" }}>Valuta / Iznos</span>
              EUR {price}
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
            <div style={{ border: "1px solid #000", padding: "5px", flex: 2, marginRight: "5px", minHeight: "40px" }}>
              <span style={{ fontSize: "9px", display: "block", fontWeight: "bold", textTransform: "uppercase" }}>Svrha plaćanja</span>
              Clanarina AMK Balkan ID: {id}
            </div>
            <div style={{ border: "1px solid #000", padding: "5px", flex: 1, minHeight: "40px" }}>
              <span style={{ fontSize: "9px", display: "block", fontWeight: "bold", textTransform: "uppercase" }}>Račun primaoca</span>
              160-0000000000000-00
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div style={{ border: "1px solid #000", padding: "5px", flex: 2, marginRight: "5px", minHeight: "40px" }}>
              <span style={{ fontSize: "9px", display: "block", fontWeight: "bold", textTransform: "uppercase" }}>Primalac</span>
              Auto Klub Balkan DOO
            </div>
            <div style={{ border: "1px solid #000", padding: "5px", flex: 1, minHeight: "40px" }}>
              <span style={{ fontSize: "9px", display: "block", fontWeight: "bold", textTransform: "uppercase" }}>Model i poziv na broj</span>
              97 - {id}
            </div>
          </div>
        </div>
      </div>

      <style>{`@media print { .no-print { display: none; } }`}</style>
    </div>
  );
}
