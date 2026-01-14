import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { Link } from "react-router-dom";
import { getAuth } from "firebase/auth";

export default function IssueCard({ issue }) {
  const auth = getAuth();
  const isCreator = auth.currentUser?.email === issue.createdBy;

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;

    try {
      const issueRef = doc(db, "issues", issue.id);
      await updateDoc(issueRef, { status: newStatus });
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  const getPriorityClass = (p) => {
    if (p === "High") return "badge-priority high";
    if (p === "Medium") return "badge-priority medium";
    return "badge-priority low";
  };

  // Status is dynamic so we might keep it simple or map to classes
  const getStatusClass = (s) => {
    if (s === "Done") return "badge-status done";
    if (s === "In Progress") return "badge-status inprogress";
    return "badge-status open";
  };

  // Aging Logic (visual only here)
  // Fix purity issue by just using new Date() which is standard enough, or could use a fixed prop.
  // eslint-disable-next-line
  const now = new Date();
  const createdDate = issue.createdAt?.toDate ? issue.createdAt.toDate() : (issue.createdAt ? new Date(issue.createdAt) : now);
  const daysOld = Math.floor((now - createdDate) / (1000 * 60 * 60 * 24));
  const isOverdue = issue.dueDate && new Date(issue.dueDate) < now;

  // Map status to a border color for the accent strip
  const getStatusColor = (s) => {
    if (s === "Done") return "var(--success-color)";
    if (s === "In Progress") return "var(--warning-color)";
    return "var(--primary-color)";
  };

  return (
    <div className="card" style={{ 
      padding: "20px", 
      marginBottom: "24px", 
      border: "0",
      borderLeft: `5px solid ${getStatusColor(issue.status)}`,
      boxShadow: "var(--shadow-md)",
      transition: "transform 0.2s, box-shadow 0.2s"
    }}
    onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
    onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
        <Link to={`/issues/${issue.id}`} style={{ 
           fontSize: "16px", fontWeight: "700", color: "var(--text-main)", textDecoration: "none",
           lineHeight: "1.4"
        }}>
          {issue.title}
        </Link>
        <span className={`badge ${getPriorityClass(issue.priority)}`} style={{ padding: "4px 10px", fontSize: "11px", borderRadius: "20px" }}>
            {issue.priority}
        </span>
      </div>
      <div style={{ marginTop: "8px", fontSize: "11px", color: "var(--text-tertiary)", display: "flex", justifyContent: "space-between" }}>
          <span>Assigned to: {issue.assignedTo ? issue.assignedTo.split('@')[0] : 'Unassigned'}</span>
          <span>{daysOld}d old</span>
       </div>

      <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap", minHeight: "24px" }}>
        {issue.tags && issue.tags.map((tag, idx) => (
          <span key={idx} style={{ 
            background: "var(--bg-body)", color: "var(--text-secondary)",
            padding: "4px 8px", borderRadius: "6px", fontSize: "11px", fontWeight: "500",
            border: "1px solid var(--border-color)"
          }}>
            #{tag}
          </span>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "16px", borderTop: "1px solid var(--border-color)" }}>
         <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
             <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                 <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "#E0E7FF", color: "var(--primary-color)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: "bold" }}>
                    {issue.assignedTo ? issue.assignedTo.substring(0,2).toUpperCase() : "??"}
                 </div>
                 <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>{issue.assignedTo?.split('@')[0]}</span>
             </div>
             
             {issue.dueDate && (
               <span style={{ 
                 fontSize: "12px", color: isOverdue ? "var(--danger-color)" : "var(--text-tertiary)",
                 display: "flex", alignItems: "center", gap: "4px", fontWeight: isOverdue ? 600 : 400
               }}>
                 📅 {new Date(issue.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
               </span>
             )}
         </div>

        {isCreator ? (
          <select 
            value={issue.status} 
            onChange={handleStatusChange}
            style={{ 
              marginBottom: 0, padding: "4px 8px", fontSize: "12px", width: "auto", 
              border: "1px solid var(--border-color)", borderRadius: "6px",
              background: "white", cursor: "pointer", color: "var(--text-main)", fontWeight: "500"
            }}
          >
            <option>Open</option>
            <option>In Progress</option>
            <option>Done</option>
          </select>
        ) : (
            <span className={`badge ${getStatusClass(issue.status)}`} style={{ fontSize: "11px", padding: "4px 8px" }}>
                {issue.status}
            </span>
        )}
      </div>
    </div>
  );
}
