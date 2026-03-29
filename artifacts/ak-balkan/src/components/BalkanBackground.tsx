export default function BalkanBackground() {
  return (
    <div style={{
      position: "fixed",
      inset: 0,
      pointerEvents: "none",
      zIndex: 0,
      overflow: "hidden",
    }}>
      {/* Deep gradient base */}
      <div style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(160deg, #071e38 0%, #061a30 45%, #08243e 100%)",
      }} />

      {/* Circuit board pattern */}
      <div style={{
        position: "absolute",
        inset: 0,
        backgroundImage: "url('/circuit-bg.svg')",
        backgroundSize: "600px 600px",
        backgroundRepeat: "repeat",
        opacity: 0.45,
      }} />

      {/* Subtle top-left radial glow (blue) */}
      <div style={{
        position: "absolute",
        top: "-10%",
        left: "-5%",
        width: "60%",
        height: "60%",
        background: "radial-gradient(ellipse, rgba(30,92,138,0.18) 0%, transparent 70%)",
        borderRadius: "50%",
      }} />

      {/* Subtle bottom-right radial glow (gold) */}
      <div style={{
        position: "absolute",
        bottom: "-10%",
        right: "10%",
        width: "50%",
        height: "50%",
        background: "radial-gradient(ellipse, rgba(197,160,89,0.08) 0%, transparent 70%)",
        borderRadius: "50%",
      }} />

      {/* Animated glowing circuit nodes */}
      <div className="circuit-node circuit-node--blue"  style={{ top: "12%",  left: "22%" }} />
      <div className="circuit-node circuit-node--blue"  style={{ top: "38%",  left: "48%" }} />
      <div className="circuit-node circuit-node--blue"  style={{ top: "62%",  left: "18%" }} />
      <div className="circuit-node circuit-node--blue"  style={{ top: "80%",  left: "55%" }} />
      <div className="circuit-node circuit-node--gold"  style={{ top: "22%",  left: "68%" }} />
      <div className="circuit-node circuit-node--gold"  style={{ top: "55%",  left: "75%" }} />
      <div className="circuit-node circuit-node--gold"  style={{ top: "72%",  left: "35%" }} />
      <div className="circuit-node circuit-node--blue"  style={{ top: "90%",  left: "80%" }} />

      {/* Balkan map silhouette */}
      <svg
        viewBox="0 0 420 520"
        style={{
          position: "absolute",
          right: "-2%",
          top: "50%",
          transform: "translateY(-50%)",
          width: "52%",
          maxWidth: "660px",
          opacity: 0.06,
          filter: "blur(0.5px)",
        }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="
            M 165,8
            L 148,14 L 132,12 L 118,20 L 105,18 L 92,28
            L 78,32 L 62,38 L 48,50 L 38,65 L 32,80
            L 28,95 L 25,112 L 22,130 L 26,148 L 30,160
            L 22,172 L 18,185 L 22,198 L 28,210
            L 24,224 L 20,238 L 26,250 L 34,258
            L 40,272 L 44,285 L 52,296 L 62,305
            L 58,316 L 52,328 L 56,340 L 66,350
            L 78,358 L 88,368 L 96,380 L 100,392
            L 108,402 L 118,410 L 128,418 L 140,422
            L 152,418 L 162,408 L 170,396 L 176,382
            L 185,372 L 195,362 L 200,348 L 196,334
            L 205,322 L 214,310 L 220,296 L 225,280
            L 232,268 L 240,255 L 248,242 L 255,228
            L 262,215 L 268,200 L 272,185 L 270,170
            L 275,155 L 282,140 L 288,125 L 290,108
            L 286,92 L 282,78 L 275,64 L 265,52
            L 252,42 L 238,34 L 222,26 L 208,18
            L 192,12 L 178,8
            Z
            M 130,430 L 120,442 L 125,455 L 138,462 L 150,458 L 158,445 L 152,432 Z
            M 155,435 L 165,448 L 175,455 L 185,448 L 182,436 L 170,430 Z
            M 70,360 L 58,370 L 52,382 L 60,392 L 72,388 L 78,376 Z
            M 200,356 L 208,370 L 218,378 L 228,370 L 224,356 L 212,350 Z
            M 220,340 L 232,352 L 244,358 L 252,348 L 246,334 L 232,330 Z
            M 95,395 L 88,408 L 92,420 L 104,424 L 112,414 L 108,400 Z
          "
          fill="#c5a059"
          fillRule="evenodd"
        />
      </svg>

      {/* Center glow behind logo area */}
      <div style={{
        position: "absolute",
        top: "18%",
        left: "50%",
        transform: "translateX(-50%)",
        width: "400px",
        height: "400px",
        background: "radial-gradient(circle, rgba(36,114,164,0.07) 0%, transparent 65%)",
        borderRadius: "50%",
      }} />
    </div>
  );
}
