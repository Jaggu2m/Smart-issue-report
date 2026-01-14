const StatCard = ({ label, count, color, bg }) => (
  <div style={{ 
    background: "white", 
    padding: "16px", 
    borderRadius: "6px", 
    border: "1px solid var(--border-color)", 
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    boxShadow: "var(--shadow-sm)"
  }}>
    <div>
      <div style={{ fontSize: "12px", textTransform: "uppercase", color: "var(--text-secondary)", fontWeight: "600", letterSpacing: "0.5px" }}>
        {label}
      </div>
      <div style={{ fontSize: "24px", fontWeight: "700", color: "var(--text-main)", marginTop: "4px" }}>
        {count}
      </div>
    </div>
    <div style={{ 
      width: "32px", height: "32px", borderRadius: "50%", 
      background: bg, color: color, 
      display: "flex", alignItems: "center", justifyContent: "center",
      fontWeight: "bold"
    }}>
      {count}
    </div>
  </div>
);

export default function IssueStats({ issues }) {
  const openCount = issues.filter((i) => i.status === "Open").length;
  const inProgressCount = issues.filter((i) => i.status === "In Progress").length;
  const doneCount = issues.filter((i) => i.status === "Done").length;

  return (
    <div style={{ display: "flex", gap: "16px", marginBottom: "32px" }}>
      <StatCard label="Open Issues" count={openCount} bg="var(--status-open-bg)" color="var(--status-open-text)" />
      <StatCard label="In Progress" count={inProgressCount} bg="var(--status-progress-bg)" color="var(--status-progress-text)" />
      <StatCard label="Completed" count={doneCount} bg="var(--status-done-bg)" color="var(--status-done-text)" />
    </div>
  );
}
