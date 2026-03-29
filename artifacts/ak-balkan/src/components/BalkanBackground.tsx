export default function BalkanBackground() {
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>

      {/* Tiefes Hintergrundgradient */}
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
          <radialGradient id="glow-center" cx="48%" cy="28%" r="34%">
            <stop offset="0%" stopColor="#1e7aaa" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#061a30" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="glow-gold-br" cx="82%" cy="75%" r="30%">
            <stop offset="0%" stopColor="#c5a059" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#061a30" stopOpacity="0" />
          </radialGradient>
          <filter id="fg" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="fb" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Hintergrundleuchten */}
        <rect width="1440" height="900" fill="url(#glow-center)" />
        <rect width="1440" height="900" fill="url(#glow-gold-br)" />

        {/* ===== SCHALTKREIS-GITTER ===== */}
        <g stroke="#1a4a6e" strokeWidth="0.5" fill="none" opacity="0.28">
          <line x1="0" y1="90"  x2="1440" y2="90"  />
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

        {/* ===== LEITERBAHNEN — Blau ===== */}
        <g stroke="#4fc3f7" strokeWidth="1.3" fill="none" opacity="0.16" filter="url(#fb)">
          <polyline points="90,90 90,270 270,270" />
          <polyline points="180,180 180,360 360,360 360,450" />
          <polyline points="0,450 90,450 90,540 180,540" />
          <polyline points="270,540 360,540 360,630 450,630" />
          <polyline points="180,90 270,90 270,180" />
          <polyline points="450,90 450,180 360,180 360,270" />
          <polyline points="540,270 540,360 450,360 450,450 540,450" />
          <polyline points="450,540 450,630 540,630 540,720" />
          <polyline points="360,720 360,810 270,810" />
          <polyline points="630,90 630,180 720,180 720,270 630,270" />
          <polyline points="630,360 720,360 720,450 630,450 630,540" />
          <polyline points="720,90 810,90 810,180 720,180" />
          <polyline points="90,630 90,720 180,720 180,810" />
        </g>

        {/* Dicke Bus-Leiterbahnen */}
        <g stroke="#4fc3f7" strokeWidth="2.8" fill="none" opacity="0.09">
          <polyline points="0,360 180,360 180,270 360,270 360,180 540,180 540,90 720,90" />
          <polyline points="0,630 90,630 90,720 270,720 270,810" />
        </g>

        {/* ===== LEITERBAHNEN — Gold ===== */}
        <g stroke="#c5a059" strokeWidth="1.3" fill="none" opacity="0.13" filter="url(#fg)">
          <polyline points="90,180 90,270" />
          <polyline points="270,90 270,180 360,180" />
          <polyline points="0,540 90,540 90,630" />
          <polyline points="450,270 540,270 540,180" />
          <polyline points="450,810 450,720 540,720" />
          <polyline points="630,270 630,360" />
        </g>

        {/* Animierter Datenfluss — Gold (links aufwärts) */}
        <g stroke="#c5a059" strokeWidth="2.5" fill="none" opacity="0.20" strokeDasharray="18,42">
          <polyline points="0,360 90,360 90,270 180,270 180,180 270,180 270,90 360,90 360,0" />
          <animateTransform attributeName="transform" type="translate" values="0,0;60,0;0,0" dur="9s" repeatCount="indefinite" />
        </g>

        {/* Animierter Datenfluss — Blau (rechts abwärts) */}
        <g stroke="#4fc3f7" strokeWidth="2" fill="none" opacity="0.16" strokeDasharray="14,32">
          <polyline points="1440,450 1350,450 1350,540 1260,540 1260,630 1170,630 1170,720 1080,720 1080,810 990,810 990,900" />
          <animateTransform attributeName="transform" type="translate" values="0,0;0,50;0,0" dur="7s" repeatCount="indefinite" />
        </g>

        {/* ===== LÖTPUNKTE (Via-Nodes) ===== */}
        <g fill="#4fc3f7" opacity="0.25">
          {([90,180,270,360,450,540,630,720] as number[]).flatMap((x) =>
            ([90,180,270,360,450,540,630,720,810] as number[]).map((y) => (
              <circle key={`v${x}-${y}`} cx={x} cy={y} r="2.5" />
            ))
          )}
        </g>

        {/* Gold-Highlight-Knoten an Kreuzungen */}
        <g fill="#c5a059" opacity="0.55" filter="url(#fg)">
          <circle cx="180" cy="360" r="4" />
          <circle cx="360" cy="270" r="4" />
          <circle cx="540" cy="180" r="4" />
          <circle cx="90"  cy="630" r="4" />
          <circle cx="270" cy="720" r="4" />
          <circle cx="630" cy="360" r="4" />
          <circle cx="450" cy="540" r="4" />
        </g>

        {/* ============================================================
            EUROPA-KARTE — Schaltkreis / PCB-Stil
            Alle Pfade mit rechtwinkligen Segmenten (H/V).
            Bereich: x 490..1430, y 55..875 im 1440×900 ViewBox.
            Skala: ~13px/Längengrad, ~22px/Breitengrad
            Ursprung: 25°W / 72°N → (490, 55)
            x = 490 + (lon + 25) * 13
            y = 55  + (72 - lat) * 22
            ============================================================ */}

        {/* --- Hauptkontinent (Europa-Kontinentalkörper inkl. Balkans) --- */}
        <g stroke="#c5a059" strokeWidth="1.9" fill="rgba(197,160,89,0.03)" opacity="0.13" filter="url(#fg)">
          <path d="
            M 712 826
            V 712
            H 693 V 657
            H 719 V 624
            H 784 V 645
            H 823 V 613
            H 797 V 580
            H 810 V 547
            H 784 V 525
            H 823 V 513
            H 862 V 525
            H 901 V 502
            H 940 V 469
            H 966 V 447
            H 992 V 436
            H 1031 V 458
            H 1070 V 480
            H 1083 V 514
            H 1057 V 547
            H 1044 V 580
            H 1031 V 613
            H 1018 V 647
            H 1044 V 691
            H 1070 V 724
            H 1096 V 757
            H 1122 V 735
            H 1148 V 768
            H 1174 V 801
            H 1148 V 813
            H 1122 V 791
            H 1096 V 813
            H 1070 V 835
            H 1044 V 813
            H 1018 V 824
            H 992  V 802
            H 966  V 813
            H 940  V 791
            H 914  V 802
            H 888  V 824
            H 862  V 835
            H 836  V 813
            H 810  V 835
            H 784  V 824
            H 758  V 846
            H 732  V 835
            H 712  V 826
            Z
          " />
        </g>

        {/* --- Skandinavien (Halbinsel) --- */}
        <g stroke="#c5a059" strokeWidth="1.9" fill="rgba(197,160,89,0.02)" opacity="0.12" filter="url(#fg)">
          <path d="
            M 966 447
            V 425
            H 992 V 392
            H 966 V 348
            H 940 V 304
            H 914 V 260
            H 927 V 216
            H 953 V 172
            H 992 V 128
            H 1044 V 84
            H 1148 V 62
            H 1213 V 84
            V 172
            H 1187 V 238
            H 1161 V 304
            H 1122 V 337
            H 1096 V 370
            H 1070 V 403
            H 1044 V 436
            H 1031 V 458
            H 992  V 469
            H 966  V 447
            Z
          " />
        </g>

        {/* --- Italiens Stiefel --- */}
        <g stroke="#c5a059" strokeWidth="1.7" fill="rgba(197,160,89,0.02)" opacity="0.12" filter="url(#fg)">
          <path d="
            M 1018 614
            V 647
            H 992  V 680
            H 966  V 713
            H 953  V 746
            H 966  V 779
            H 979  V 812
            H 992  V 824
            H 1005 V 801
            H 992  V 779
            H 1005 V 757
            H 1018 V 735
            H 1031 V 757
            H 1044 V 779
            H 1031 V 801
            H 1018 V 812
            H 1031 V 824
            H 1044 V 801
            H 1057 V 768
            H 1044 V 735
            H 1031 V 713
            H 1044 V 691
            H 1031 V 658
            H 1018 V 625
            Z
          " />
        </g>

        {/* --- Großbritannien (Insel) --- */}
        <g stroke="#c5a059" strokeWidth="1.5" fill="rgba(197,160,89,0.02)" opacity="0.11">
          <path d="
            M 797 514
            V 491
            H 771 V 469
            H 784 V 436
            H 771 V 403
            H 784 V 381
            H 810 V 392
            H 823 V 414
            H 810 V 447
            H 823 V 469
            H 810 V 492
            H 797 V 514
            Z
          " />
          {/* Irland */}
          <path d="
            M 745 469 V 447 H 732 V 425 H 745 V 403 H 758 V 425 H 771 V 447 H 758 V 469 Z
          " />
        </g>

        {/* === Innere Grenzen (dezente gestrichelte Linien) === */}
        <g stroke="#c5a059" strokeWidth="0.8" fill="none" opacity="0.06" strokeDasharray="6,7">
          {/* Frankreich von Atlantikküste getrennt */}
          <polyline points="836,524 888,524 888,580 862,580" />
          {/* Deutschland/Frankreich Linie */}
          <line x1="862" y1="513" x2="862" y2="580" />
          {/* Balkan-Binnengrenze */}
          <polyline points="1044,625 1044,670 1070,670 1070,710" />
          <line x1="1018" y1="647" x2="1018" y2="690" />
          {/* Rumänien/Bulgarien Grenze */}
          <line x1="1096" y1="724" x2="1148" y2="724" />
          {/* Norwegen/Schweden Linie */}
          <polyline points="940,304 966,304 966,370 1000,370" />
          {/* Deutschland/Polen */}
          <line x1="1031" y1="480" x2="1031" y2="547" />
        </g>

        {/* === Europäische Hauptstädte (Punkte + Kürzel) === */}
        <g opacity="0.30">
          {/* Berlin */}
          <circle cx="1010" cy="492" r="3.5" fill="#c5a059" />
          {/* Paris */}
          <circle cx="836"  cy="536" r="3.5" fill="#c5a059" />
          {/* Madrid */}
          <circle cx="758"  cy="690" r="3.5" fill="#c5a059" />
          {/* Rom */}
          <circle cx="988"  cy="746" r="3.5" fill="#c5a059" />
          {/* Wien */}
          <circle cx="1036" cy="591" r="3"   fill="#c5a059" />
          {/* Warschau */}
          <circle cx="1062" cy="514" r="3"   fill="#c5a059" />
          {/* Belgrad — Hauptsitz */}
          <circle cx="1058" cy="658" r="5"   fill="#c5a059" />
          <circle cx="1058" cy="658" r="9" fill="none" stroke="#c5a059" strokeWidth="1.3" />
          {/* Sofia */}
          <circle cx="1084" cy="691" r="3"   fill="#c5a059" />
          {/* Athen */}
          <circle cx="1042" cy="812" r="3"   fill="#c5a059" />
          {/* Stockholm */}
          <circle cx="1006" cy="359" r="3"   fill="#c5a059" />
          {/* Oslo */}
          <circle cx="940"  cy="348" r="3"   fill="#c5a059" />
          {/* Helsinki */}
          <circle cx="1096" cy="304" r="3"   fill="#c5a059" />
          {/* London */}
          <circle cx="806"  cy="491" r="3"   fill="#c5a059" />
          {/* Bukarest */}
          <circle cx="1136" cy="669" r="3"   fill="#c5a059" />
        </g>

        {/* Stadtbezeichnungen */}
        <g fill="#c5a059" opacity="0.22" fontSize="8.5" fontFamily="monospace" letterSpacing="0.5">
          <text x="1018" y="490">BE</text>
          <text x="844"  y="534">PA</text>
          <text x="766"  y="688">MA</text>
          <text x="996"  y="744">RM</text>
          <text x="1068" y="656">BG</text>
          <text x="1092" y="689">SF</text>
          <text x="1050" y="810">AT</text>
          <text x="1014" y="357">ST</text>
          <text x="814"  y="489">LN</text>
          <text x="1144" y="667">BU</text>
        </g>

      </svg>

      {/* Animierte pulsierende Knoten */}
      <div className="circuit-node circuit-node--blue" style={{ top: "12%",  left: "22%" }} />
      <div className="circuit-node circuit-node--blue" style={{ top: "38%",  left: "48%" }} />
      <div className="circuit-node circuit-node--blue" style={{ top: "62%",  left: "18%" }} />
      <div className="circuit-node circuit-node--blue" style={{ top: "80%",  left: "55%" }} />
      <div className="circuit-node circuit-node--gold" style={{ top: "22%",  left: "68%" }} />
      <div className="circuit-node circuit-node--gold" style={{ top: "55%",  left: "78%" }} />
      <div className="circuit-node circuit-node--gold" style={{ top: "72%",  left: "35%" }} />
      <div className="circuit-node circuit-node--blue" style={{ top: "90%",  left: "80%" }} />
      <div className="circuit-node circuit-node--gold" style={{ top: "8%",   left: "62%" }} />
      <div className="circuit-node circuit-node--blue" style={{ top: "42%",  left: "88%" }} />
    </div>
  );
}
