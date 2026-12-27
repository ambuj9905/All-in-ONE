export default function SiteLoading() {
  return (
    <div
      aria-live="polite"
      aria-busy="true"
      style={{
        minHeight: "55vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        color: "var(--muted)",
      }}
    >
      <span
        style={{
          width: 34,
          height: 34,
          borderRadius: "50%",
          border: "3px solid var(--line, #eee6d8)",
          borderTopColor: "var(--orange, #f26a1b)",
          animation: "spin 0.7s linear infinite",
        }}
      />
      <span style={{ fontSize: 13.5 }}>Loading…</span>
      <style>{"@keyframes spin { to { transform: rotate(360deg); } }"}</style>
    </div>
  );
}
