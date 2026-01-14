import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { doc, getDoc, updateDoc, arrayUnion } from "firebase/firestore";
import { db } from "../firebase/config";
import { getAuth } from "firebase/auth";

export default function IssueDetails() {
  const { id } = useParams();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const auth = getAuth();
  const user = auth.currentUser;

  useEffect(() => {
    const fetchIssue = async () => {
      const docRef = doc(db, "issues", id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setIssue({ id: docSnap.id, ...docSnap.data() });
      } else {
        console.log("No such document!");
      }
      setLoading(false);
    };

    fetchIssue();
  }, [id]);

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    const commentData = {
      text: newComment,
      author: user.email,
      createdAt: new Date().toISOString(),
    };

    const issueRef = doc(db, "issues", id);
    await updateDoc(issueRef, {
      comments: arrayUnion(commentData),
      activity: arrayUnion({
        text: `Comment added by ${user.email}`,
        createdAt: new Date().toISOString(),
      }),
    });

    setIssue((prev) => ({
      ...prev,
      comments: [...(prev.comments || []), commentData],
      activity: [
        ...(prev.activity || []),
        { text: `Comment added by ${user.email}`, createdAt: new Date().toISOString() },
      ],
    }));

    setNewComment("");
  };

  if (loading) return <p>Loading...</p>;
  if (!issue) return <p>Issue not found.</p>;

  // Aging Logic
  // Avoid Date.now() in render for purity if possible, or accept it for display. 
  // Better to fallback to current moment if needed but fixed value is better for consistency.
  const now = new Date(); 
  const createdDate = issue.createdAt?.toDate ? issue.createdAt.toDate() : (issue.createdAt ? new Date(issue.createdAt) : now);
  const daysOld = Math.floor((now - createdDate) / (1000 * 60 * 60 * 24));
  
  const getAgingColor = (d) => {
     if (d > 10) return "var(--danger-color)";
     if (d > 5) return "var(--warning-color)";
     return "var(--success-color)";
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-body)", display: "flex", flexDirection: "column" }}>
       {/* Simple Header */}
       <header style={{ background: "white", padding: "12px var(--space-lg)", borderBottom: "1px solid var(--border-color)", display: "flex", alignItems: "center" }}>
          <Link to="/dashboard" style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-secondary)", fontWeight: "500" }}>
             ← Back to Dashboard
          </Link>
       </header>

       <main className="container" style={{ paddingTop: "var(--space-xl)", paddingBottom: "var(--space-xl)", flex: 1 }}>
         <div className="card fade-in">
            {/* Title & Age Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px", paddingBottom: "16px", borderBottom: "1px solid var(--border-color)" }}>
              <div>
                 <div style={{ fontSize: "12px", textTransform: "uppercase", color: "var(--text-secondary)", fontWeight: "700", marginBottom: "8px" }}>
                    ID: {id.substring(0,8)}
                 </div>
                 <h2 style={{ fontSize: "28px", margin: 0, lineHeight: 1.2 }}>{issue.title}</h2>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "#EBECF0", padding: "4px 12px", borderRadius: "16px" }}>
                 <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: getAgingColor(daysOld) }}></div>
                 <span style={{ fontSize: "12px", fontWeight: "600", color: "var(--text-secondary)" }}>{daysOld} days old</span>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr", gap: "32px" }}>
               {/* Left Column: Description & Comments */}
               <div>
                  <div style={{ marginBottom: "32px" }}>
                     <h3 style={{ fontSize: "16px", color: "var(--text-secondary)", marginBottom: "12px" }}>Description</h3>
                     <div style={{ background: "#FAFBFC", padding: "16px", borderRadius: "4px", border: "1px solid var(--border-color)", minHeight: "100px" }}>
                        {issue.description}
                     </div>
                  </div>

                  <hr style={{ border: "0", borderTop: "1px solid var(--border-color)", margin: "32px 0" }} />

                  <div>
                    <h3 style={{ fontSize: "16px", marginBottom: "16px" }}>Comments</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "24px" }}>
                      {issue.comments && issue.comments.map((c, i) => (
                        <div key={i} style={{ display: "flex", gap: "12px" }}>
                           <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#dfe1e6", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "bold", color: "#172B4D" }}>
                              {c.author.charAt(0).toUpperCase()}
                           </div>
                           <div style={{ flex: 1 }}>
                              <div style={{ display: "flex", gap: "8px", alignItems: "baseline", marginBottom: "4px" }}>
                                 <strong style={{ fontSize: "14px", color: "var(--text-main)" }}>{c.author}</strong>
                                 <span style={{ fontSize: "11px", color: "var(--text-tertiary)" }}>{new Date(c.createdAt).toLocaleString()}</span>
                              </div>
                              <div style={{ color: "var(--text-main)", fontSize: "14px" }}>{c.text}</div>
                           </div>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: "flex", gap: "12px" }}>
                       <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#0052CC", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: "12px" }}>
                          You
                       </div>
                       <div style={{ flex: 1 }}>
                          <textarea 
                            style={{ height: "80px", marginBottom: "8px" }}
                            placeholder="Add a comment..."
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                          />
                          <button onClick={handleAddComment} className="btn btn-primary">Post Comment</button>
                       </div>
                    </div>
                  </div>
               </div>

               {/* Right Column: Metadata & Activity */}
               <div style={{ borderLeft: "1px solid var(--border-color)", paddingLeft: "24px" }}>
                  <div className="flex-col" style={{ gap: "24px", marginBottom: "32px" }}>
                     <div>
                        <div style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: "600", marginBottom: "4px" }}>Status</div>
                        <span className={`badge badge-status ${issue.status.toLowerCase().replace(" ", "")}`} style={{ fontSize: "13px" }}>{issue.status}</span>
                     </div>
                     <div>
                        <div style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: "600", marginBottom: "4px" }}>Priority</div>
                        <span className={`badge badge-priority ${issue.priority.toLowerCase()}`} style={{ fontSize: "13px" }}>{issue.priority}</span>
                     </div>
                     <div>
                        <div style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: "600", marginBottom: "4px" }}>Assigned To</div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                           <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "#dfe1e6" }}></div>
                           <span style={{ fontSize: "14px" }}>{issue.assignedTo}</span>
                        </div>
                     </div>
                     {issue.dueDate && (
                        <div>
                           <div style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: "600", marginBottom: "4px" }}>Due Date</div>
                           <div>{issue.dueDate}</div>
                        </div>
                     )}
                     {issue.tags && issue.tags.length > 0 && (
                        <div>
                           <div style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: "600", marginBottom: "4px" }}>Tags</div>
                           <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                              {issue.tags.map((tag, i) => (
                                 <span key={i} style={{ background: "#EBECF0", padding: "2px 6px", borderRadius: "3px", fontSize: "12px" }}>{tag}</span>
                              ))}
                           </div>
                        </div>
                     )}
                  </div>

                  <div>
                     <h3 style={{ fontSize: "14px", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: "16px" }}>Activity</h3>
                     <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                        {issue.activity && issue.activity.map((act, i) => (
                           <div key={i} style={{ fontSize: "12px", borderLeft: "2px solid #border-color", paddingLeft: "12px", position: "relative" }}>
                              <div style={{ color: "var(--text-main)" }}>{act.text}</div>
                              <div style={{ color: "var(--text-tertiary)", fontSize: "11px", marginTop: "2px" }}>{new Date(act.createdAt).toLocaleString()}</div>
                           </div>
                        ))}
                     </div>
                  </div>
               </div>
            </div>
         </div>
       </main>
    </div>
  );
}
