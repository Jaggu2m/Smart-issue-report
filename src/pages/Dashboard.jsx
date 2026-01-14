import { signOut } from "firebase/auth";
import { auth } from "../firebase/config";
import { useState } from "react";

import CreateIssue from "../components/CreateIssue";
import IssueList from "../components/IssueList";
import IssueStats from "../components/IssueStats";

export default function Dashboard({ user }) {
  const [issues, setIssues] = useState([]);

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Top Navigation - Sticky & Clean */ }
      <nav style={{ 
        background: "white", 
        borderBottom: "1px solid var(--border-color)", 
        padding: "0 var(--space-xl)", 
        height: "72px", 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "space-between",
        boxShadow: "var(--shadow-sm)",
        position: "sticky",
        top: 0,
        zIndex: 100
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ 
            width: "40px", height: "40px", 
            background: "linear-gradient(135deg, var(--primary-color), var(--primary-hover))", 
            borderRadius: "10px",
            boxShadow: "0 4px 6px rgba(79, 70, 229, 0.3)"
          }}></div>
          <div>
             <h1 style={{ fontSize: "20px", fontWeight: "700", color: "var(--text-main)", margin: 0, letterSpacing: "-0.5px" }}>Smart Issue Board</h1>
             <span style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: "500" }}>Project Dashboard</span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          <div style={{ textAlign: "right", display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-main)" }}>
              {user.displayName || user.email.split('@')[0].split('.')[0].replace(/^\w/, c => c.toUpperCase())}
            </span>
            <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>{user.email}</span>
          </div>
          <button onClick={handleLogout} className="btn" style={{ 
             background: "white", border: "1px solid var(--border-color)", 
             color: "var(--text-secondary)", fontSize: "13px", padding: "8px 16px",
             boxShadow: "var(--shadow-sm)"
          }}>
            Log Out
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container" style={{ paddingTop: "var(--space-xl)", paddingBottom: "var(--space-xl)", flex: 1 }}>
        <div style={{ marginBottom: "32px" }}>
          <h2 style={{ fontSize: "24px", marginBottom: "8px" }}>Dashboard</h2>
          <p style={{ color: "var(--text-secondary)", margin: 0 }}>Overview of project issues and status.</p>
        </div>

        {/* Stats Section */}
        <IssueStats issues={issues} />
        
        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "var(--space-xl)" }}>
          {/* Left Column: Issue List */}
          <div>
            <IssueList setIssuesParent={setIssues} />
          </div>

          {/* Right Column: Create Issue */}
          <div>
            <CreateIssue user={user} />
          </div>
        </div>
      </main>
    </div>
  );
}
