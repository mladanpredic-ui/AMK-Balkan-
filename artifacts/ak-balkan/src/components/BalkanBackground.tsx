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
