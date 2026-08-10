export default function ProgressBar({ value, max, color = "#f6c244" }) {
  const pct = Math.min(100, Math.round((value / max) * 100)) || 0;

  return (
    <div style={{
      background: "rgba(128, 128, 128, 0.25)",
      borderRadius: 99,
      height: 8,
      overflow: "hidden",
      width: "100%",
    }}>
      <div style={{
        width: `${pct}%`,
        height: "100%",
        borderRadius: 99,
        background: color,
        transition: "width 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
        minWidth: pct > 0 ? 4 : 0,
      }} />
    </div>
  );
}
