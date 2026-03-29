export default function BalkanBackground() {
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>

      {/* Deep gradient base */}
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(155deg, #071e38 0%, #061a30 50%, #082540 100%)",
      }} />

      <svg
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="glow-center" cx="50%" cy="26%" r="32%">
            <stop offset="0%" stopColor="#1e7aaa" stopOpacity="0.13" />
            <stop offset="100%" stopColor="#061a30" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="glow-gold-br" cx="78%" cy="78%" r="28%">
            <stop offset="0%" stopColor="#c5a059" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#061a30" stopOpacity="0" />
          </radialGradient>
          <filter id="glow-gold" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="glow-blue" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Radial glows */}
        <rect width="1440" height="900" fill="url(#glow-center)" />
        <rect width="1440" height="900" fill="url(#glow-gold-br)" />

        {/* ===== CIRCUIT GRID ===== */}
        <g stroke="#1a4a6e" strokeWidth="0.5" fill="none" opacity="0.30">
          <line x1="0" y1="90" x2="1440" y2="90" />
          <line x1="0" y1="180" x2="1440" y2="180" />
          <line x1="0" y1="270" x2="1440" y2="270" />
          <line x1="0" y1="360" x2="1440" y2="360" />
          <line x1="0" y1="450" x2="1440" y2="450" />
          <line x1="0" y1="540" x2="1440" y2="540" />
          <line x1="0" y1="630" x2="1440" y2="630" />
          <line x1="0" y1="720" x2="1440" y2="720" />
          <line x1="0" y1="810" x2="1440" y2="810" />
          <line x1="90"   y1="0" x2="90"   y2="900" />
          <line x1="180"  y1="0" x2="180"  y2="900" />
          <line x1="270"  y1="0" x2="270"  y2="900" />
          <line x1="360"  y1="0" x2="360"  y2="900" />
          <line x1="450"  y1="0" x2="450"  y2="900" />
          <line x1="540"  y1="0" x2="540"  y2="900" />
          <line x1="630"  y1="0" x2="630"  y2="900" />
          <line x1="720"  y1="0" x2="720"  y2="900" />
          <line x1="810"  y1="0" x2="810"  y2="900" />
          <line x1="900"  y1="0" x2="900"  y2="900" />
          <line x1="990"  y1="0" x2="990"  y2="900" />
          <line x1="1080" y1="0" x2="1080" y2="900" />
          <line x1="1170" y1="0" x2="1170" y2="900" />
          <line x1="1260" y1="0" x2="1260" y2="900" />
          <line x1="1350" y1="0" x2="1350" y2="900" />
        </g>

        {/* ===== CIRCUIT TRACES — Blue ===== */}
        <g stroke="#4fc3f7" strokeWidth="1.3" fill="none" opacity="0.17" filter="url(#glow-blue)">
          <polyline points="90,90 90,270 270,270" />
          <polyline points="180,180 180,360 360,360 360,450" />
          <polyline points="0,450 90,450 90,540 180,540" />
          <polyline points="270,270 360,270 360,360" />
          <polyline points="90,630 90,720 180,720 180,810" />
          <polyline points="270,540 360,540 360,630 450,630" />
          <polyline points="180,90 270,90 270,180" />
          <polyline points="450,90 450,180 360,180 360,270" />
          <polyline points="540,270 540,360 450,360 450,450 540,450" />
          <polyline points="450,540 450,630 540,630 540,720" />
          <polyline points="360,720 360,810 270,810 270,900" />
          <polyline points="540,720 540,810 630,810" />
          <polyline points="630,90 630,180 720,180 720,270 630,270" />
          <polyline points="630,360 720,360 720,450 630,450 630,540" />
          <polyline points="630,630 720,630 720,720 630,720 630,810" />
          <polyline points="720,90 810,90 810,180 720,180" />
          <polyline points="1260,810 1260,720 1350,720 1350,630" />
          <polyline points="1350,450 1350,540 1260,540 1260,630" />
          <polyline points="1350,270 1350,360 1260,360 1260,270 1170,270" />
          <polyline points="1170,810 1170,720 1080,720 1080,810" />
        </g>

        {/* Thick bus traces */}
        <g stroke="#4fc3f7" strokeWidth="2.8" fill="none" opacity="0.09">
          <polyline points="0,360 180,360 180,270 360,270 360,180 540,180 540,90 720,90" />
          <polyline points="0,630 90,630 90,720 270,720 270,810 540,810 540,900" />
        </g>

        {/* ===== CIRCUIT TRACES — Gold ===== */}
        <g stroke="#c5a059" strokeWidth="1.3" fill="none" opacity="0.14" filter="url(#glow-gold)">
          <polyline points="90,180 90,270" />
          <polyline points="270,90 270,180 360,180" />
          <polyline points="0,540 90,540 90,630" />
          <polyline points="450,270 540,270 540,180" />
          <polyline points="450,810 450,720 540,720" />
          <polyline points="630,270 630,360" />
          <polyline points="1350,90 1350,180 1260,180 1260,90" />
          <polyline points="1350,810 1260,810 1260,720" />
          <polyline points="1170,90 1170,180 1080,180 1080,90" />
        </g>

        {/* Animated data-flow trace (gold, left side, going diagonally step-wise) */}
        <g stroke="#c5a059" strokeWidth="2.5" fill="none" opacity="0.22" strokeDasharray="18,42">
          <polyline points="0,360 90,360 90,270 180,270 180,180 270,180 270,90 360,90 360,0" />
          <animateTransform attributeName="transform" type="translate" values="0,0;60,0;0,0" dur="9s" repeatCount="indefinite" />
        </g>

        {/* Animated data-flow trace (blue, right side, going down) */}
        <g stroke="#4fc3f7" strokeWidth="2" fill="none" opacity="0.18" strokeDasharray="14,32">
          <polyline points="1440,540 1350,540 1350,630 1260,630 1260,720 1170,720 1170,810 1080,810 1080,900" />
          <animateTransform attributeName="transform" type="translate" values="0,0;0,50;0,0" dur="7s" repeatCount="indefinite" />
        </g>

        {/* ===== VIA NODES — small blue ===== */}
        <g fill="#4fc3f7" opacity="0.28">
          {([90,180,270,360,450,540,630,720] as number[]).flatMap((x) =>
            ([90,180,270,360,450,540,630,720,810] as number[]).map((y) => (
              <circle key={`v${x}-${y}`} cx={x} cy={y} r="2.5" />
            ))
          )}
        </g>

        {/* Gold highlight nodes at trace junctions */}
        <g fill="#c5a059" opacity="0.55" filter="url(#glow-gold)">
          <circle cx="180" cy="360" r="4" />
          <circle cx="360" cy="270" r="4" />
          <circle cx="540" cy="180" r="4" />
          <circle cx="90"  cy="630" r="4" />
          <circle cx="270" cy="720" r="4" />
          <circle cx="630" cy="360" r="4" />
          <circle cx="1260" cy="540" r="4" />
          <circle cx="1350" cy="720" r="4" />
          <circle cx="1170" cy="180" r="4" />
        </g>

        {/* ===== BALKAN MAP — Circuit-Schaltkreis-Stil ===== */}
        {/*
          Vereinfachte Landkarte des Balkans mit rechtwinkligen Pfaden (PCB-Stil).
          Uhrzeigersinn ab NW-Ecke (Slowenien/Österreich-Grenze).
          Bereich: x 750..1130, y 110..650 (rechte Bildschirmhälfte).
        */}
        <g opacity="0.12" filter="url(#glow-gold)">
          <path
            d="
              M 810 120
              H 1110
              V 230
              H 1130
              V 340
              H 1100
              V 365
              H 1060
              V 385
              H 1005
              V 375
              H 960
              V 390
              H 900
              V 375
              H 870
              V 408
              H 852
              V 458
              H 862
              V 515
              H 872
              V 572
              H 852
              V 618
              H 838
              V 648
              H 820
              V 618
              H 800
              V 568
              H 788
              V 525
              H 768
              V 480
              H 750
              V 430
              H 760
              V 370
              H 742
              V 308
              H 760
              V 248
              H 772
              V 188
              H 792
              V 148
              H 810
              Z
            "
            stroke="#c5a059"
            strokeWidth="2.2"
            fill="rgba(197,160,89,0.04)"
          />
        </g>

        {/* Interne Landesgrenzen (gestrichelt, sehr dezent) */}
        <g stroke="#c5a059" strokeWidth="0.9" fill="none" opacity="0.06" strokeDasharray="7,6">
          {/* Grobe Serbien-Kroatien Linie */}
          <polyline points="820,225 880,225 880,310" />
          {/* Serbien-Bosnien */}
          <line x1="820" y1="285" x2="820" y2="345" />
          {/* Bulgarien-Block */}
          <polyline points="965,120 1065,120 1065,340 965,340 965,120" />
          {/* Rumänien-Block */}
          <polyline points="965,120 1110,120 1110,230 1065,230 1065,120" />
          {/* Griechenland/Nordmazedonien */}
          <line x1="872" y1="390" x2="962" y2="390" />
          {/* Peloponnes-Verbindung */}
          <line x1="822" y1="560" x2="862" y2="560" />
          <line x1="842" y1="560" x2="842" y2="530" />
        </g>

        {/* Stadtpunkte auf der Karte */}
        <g opacity="0.28">
          {/* Belgrad */}
          <circle cx="900" cy="268" r="4.5" fill="#c5a059" />
          <circle cx="900" cy="268" r="8" fill="none" stroke="#c5a059" strokeWidth="1.2" />
          {/* Zagreb */}
          <circle cx="820" cy="222" r="3" fill="#c5a059" />
          {/* Sarajevo */}
          <circle cx="845" cy="312" r="3" fill="#c5a059" />
          {/* Sofia */}
          <circle cx="1012" cy="310" r="3" fill="#c5a059" />
          {/* Athen */}
          <circle cx="900" cy="578" r="3" fill="#c5a059" />
          {/* Bukarest */}
          <circle cx="1062" cy="182" r="3" fill="#c5a059" />
          {/* Podgorica */}
          <circle cx="788" cy="378" r="2.5" fill="#c5a059" />
          {/* Skopje */}
          <circle cx="918" cy="382" r="2.5" fill="#c5a059" />
          {/* Tirana */}
          <circle cx="770" cy="422" r="2.5" fill="#c5a059" />
        </g>

        {/* Stadtkürzeln */}
        <g fill="#c5a059" opacity="0.20" fontSize="9" fontFamily="monospace" letterSpacing="0.5">
          <text x="910" y="265">BG</text>
          <text x="1020" y="307">SF</text>
          <text x="905" y="598">AT</text>
          <text x="1072" y="180">BU</text>
        </g>

        {/* ===== AUTO — Draufsicht-Silhouetten ===== */}

        {/* Auto 1 — links unten, blau, leicht geneigt */}
        <g transform="translate(198,640) rotate(-12)" stroke="#4fc3f7" strokeWidth="1.4" fill="none" opacity="0.10" filter="url(#glow-blue)">
          <rect x="-28" y="-66" width="56" height="132" rx="11" />
          <line x1="-20" y1="-53" x2="20" y2="-53" />
          <line x1="-20" y1="53" x2="20" y2="53" />
          <rect x="-17" y="-40" width="34" height="80" rx="4" />
          <line x1="-10" y1="-61" x2="10" y2="-61" />
          <rect x="-36" y="-57" width="8" height="21" rx="2.5" />
          <rect x="28"  y="-57" width="8" height="21" rx="2.5" />
          <rect x="-36" y="36"  width="8" height="21" rx="2.5" />
          <rect x="28"  y="36"  width="8" height="21" rx="2.5" />
        </g>

        {/* Auto 2 — rechts oben, gold, anderer Winkel */}
        <g transform="translate(1325,195) rotate(18)" stroke="#c5a059" strokeWidth="1.4" fill="none" opacity="0.09" filter="url(#glow-gold)">
          <rect x="-24" y="-56" width="48" height="112" rx="10" />
          <line x1="-17" y1="-44" x2="17" y2="-44" />
          <line x1="-17" y1="44" x2="17" y2="44" />
          <rect x="-14" y="-33" width="28" height="66" rx="3.5" />
          <line x1="-9"  y1="-51" x2="9"  y2="-51" />
          <rect x="-31" y="-47" width="7" height="18" rx="2" />
          <rect x="24"  y="-47" width="7" height="18" rx="2" />
          <rect x="-31" y="29"  width="7" height="18" rx="2" />
          <rect x="24"  y="29"  width="7" height="18" rx="2" />
        </g>

        {/* Auto 3 — rechts unten, blau, stärker geneigt */}
        <g transform="translate(1315,758) rotate(-28)" stroke="#4fc3f7" strokeWidth="1.3" fill="none" opacity="0.09" filter="url(#glow-blue)">
          <rect x="-22" y="-52" width="44" height="104" rx="9" />
          <line x1="-15" y1="-41" x2="15" y2="-41" />
          <line x1="-15" y1="41" x2="15" y2="41" />
          <rect x="-13" y="-30" width="26" height="60" rx="3" />
          <line x1="-8"  y1="-48" x2="8"  y2="-48" />
          <rect x="-28" y="-43" width="6" height="16" rx="2" />
          <rect x="22"  y="-43" width="6" height="16" rx="2" />
          <rect x="-28" y="27"  width="6" height="16" rx="2" />
          <rect x="22"  y="27"  width="6" height="16" rx="2" />
        </g>

        {/* Auto 4 — links oben, klein, kaum sichtbar */}
        <g transform="translate(435,115) rotate(9)" stroke="#4fc3f7" strokeWidth="1.2" fill="none" opacity="0.08">
          <rect x="-19" y="-44" width="38" height="88" rx="7" />
          <line x1="-13" y1="-35" x2="13" y2="-35" />
          <line x1="-13" y1="35" x2="13" y2="35" />
          <rect x="-10" y="-25" width="20" height="50" rx="3" />
          <rect x="-25" y="-36" width="6" height="13" rx="2" />
          <rect x="19"  y="-36" width="6" height="13" rx="2" />
          <rect x="-25" y="23"  width="6" height="13" rx="2" />
          <rect x="19"  y="23"  width="6" height="13" rx="2" />
        </g>

        {/* ===== LENKRÄDER ===== */}

        {/* Lenkrad 1 — unten mitte-links, gold */}
        <g transform="translate(558,738)" stroke="#c5a059" strokeWidth="1.6" fill="none" opacity="0.10" filter="url(#glow-gold)">
          <circle cx="0" cy="0" r="52" />
          <circle cx="0" cy="0" r="46" />
          <circle cx="0" cy="0" r="10" />
          {/* 3 Speichen */}
          <line x1="0"    y1="-10"  x2="0"    y2="-46" />
          <line x1="8.7"  y1="5"    x2="39.8" y2="23"  />
          <line x1="-8.7" y1="5"    x2="-39.8" y2="23" />
          {/* Griffmarkierungen */}
          <circle cx="0"   cy="-49" r="3" />
          <circle cx="0"   cy="49"  r="3" />
          <circle cx="-49" cy="0"   r="3" />
          <circle cx="49"  cy="0"   r="3" />
        </g>

        {/* Lenkrad 2 — rechts mitte, blau */}
        <g transform="translate(1208,625)" stroke="#4fc3f7" strokeWidth="1.4" fill="none" opacity="0.09" filter="url(#glow-blue)">
          <circle cx="0" cy="0" r="43" />
          <circle cx="0" cy="0" r="37" />
          <circle cx="0" cy="0" r="8"  />
          <line x1="0"    y1="-8"   x2="0"    y2="-37" />
          <line x1="6.9"  y1="4"    x2="32.1"  y2="18.5" />
          <line x1="-6.9" y1="4"    x2="-32.1" y2="18.5" />
          <circle cx="0"   cy="-40" r="2.5" />
          <circle cx="0"   cy="40"  r="2.5" />
          <circle cx="-40" cy="0"   r="2.5" />
          <circle cx="40"  cy="0"   r="2.5" />
        </g>

        {/* Lenkrad 3 — links mitte, sehr dezent */}
        <g transform="translate(52,420)" stroke="#4fc3f7" strokeWidth="1.1" fill="none" opacity="0.07">
          <circle cx="0" cy="0" r="34" />
          <circle cx="0" cy="0" r="28" />
          <circle cx="0" cy="0" r="6"  />
          <line x1="0"    y1="-6"   x2="0"    y2="-28" />
          <line x1="5.2"  y1="3"    x2="24.2"  y2="14"  />
          <line x1="-5.2" y1="3"    x2="-24.2" y2="14"  />
        </g>

        {/* ===== SCHRAUBENSCHLÜSSEL (schematisch) ===== */}
        <g transform="translate(502,228) rotate(42)" stroke="#4fc3f7" strokeWidth="1.5" fill="none" opacity="0.09">
          {/* Griff */}
          <rect x="-5" y="12" width="10" height="72" rx="3" />
          {/* Kopf */}
          <path d="M -18 12 C -18,-10 -10,-22 0,-22 C 10,-22 18,-10 18,12 L 8,12 L 8,2 C 8,-5 4,-10 0,-10 C -4,-10 -8,-5 -8,2 L -8,12 Z" />
        </g>

        {/* ===== SCHLÜSSEL (schematisch) ===== */}
        <g transform="translate(122,792) rotate(-28)" stroke="#c5a059" strokeWidth="1.4" fill="none" opacity="0.08">
          <circle cx="0" cy="0" r="19" />
          <circle cx="0" cy="0" r="11" />
          <line x1="0" y1="19"  x2="0"  y2="68" />
          <line x1="0" y1="38"  x2="9"  y2="38" />
          <line x1="0" y1="50"  x2="13" y2="50" />
          <line x1="0" y1="62"  x2="9"  y2="62" />
        </g>

        {/* ===== REIFENSPUR-MUSTER (dekorativ) ===== */}
        <g stroke="#4fc3f7" strokeWidth="1" fill="none" opacity="0.06" strokeDasharray="3,7">
          <path d="M 50 50 Q 200 150 100 300 Q 0 450 150 550" />
          <path d="M 75 50 Q 225 150 125 300 Q 25 450 175 550" />
        </g>
        <g stroke="#c5a059" strokeWidth="1" fill="none" opacity="0.06" strokeDasharray="3,7">
          <path d="M 1390 200 Q 1250 350 1380 500 Q 1440 600 1300 750" />
          <path d="M 1365 200 Q 1225 350 1355 500 Q 1415 600 1275 750" />
        </g>

      </svg>

      {/* Animierte Schaltkreis-Nodes (Pulse-Effekt) */}
      <div className="circuit-node circuit-node--blue" style={{ top: "12%",  left: "22%" }} />
      <div className="circuit-node circuit-node--blue" style={{ top: "38%",  left: "48%" }} />
      <div className="circuit-node circuit-node--blue" style={{ top: "62%",  left: "18%" }} />
      <div className="circuit-node circuit-node--blue" style={{ top: "80%",  left: "55%" }} />
      <div className="circuit-node circuit-node--gold" style={{ top: "22%",  left: "68%" }} />
      <div className="circuit-node circuit-node--gold" style={{ top: "55%",  left: "75%" }} />
      <div className="circuit-node circuit-node--gold" style={{ top: "72%",  left: "35%" }} />
      <div className="circuit-node circuit-node--blue" style={{ top: "90%",  left: "80%" }} />
      <div className="circuit-node circuit-node--gold" style={{ top: "8%",   left: "60%" }} />
      <div className="circuit-node circuit-node--blue" style={{ top: "45%",  left: "88%" }} />
    </div>
  );
}
