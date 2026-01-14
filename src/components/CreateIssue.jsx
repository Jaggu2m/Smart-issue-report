import { useState, useEffect } from "react";
import {
  addDoc,
  collection,
  serverTimestamp,
  getDocs,
  query,
  orderBy,
  limit,
} from "firebase/firestore";
import { db } from "../firebase/config";


export default function CreateIssue({ user }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Low");
  const [assignedTo, setAssignedTo] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [tags, setTags] = useState("");
  const [similarIssues, setSimilarIssues] = useState([]);

  // Auto-Priority Logic
  useEffect(() => {
    const text = (title + " " + description).toLowerCase();
    if (text.includes("crash") || text.includes("critical") || text.includes("data loss")) {
      setPriority("High");
    } else if (text.includes("enhancement") || text.includes("improvement")) {
      setPriority("Medium");
    }
  }, [title, description]);

  // Duplicate Check logic
  useEffect(() => {
    if (title.length < 5) {
      setSimilarIssues([]);
      return;
    }

    const checkDuplicates = async () => {
      // Simple client-side filtering for demo (not efficient for large DBs but "Smart" for demo)
      // Ideally use Algolia or similar for full text. 
      // checkSimilarIssue existing function was a bit heavy for useEffect.
      // Let's keep it simple: check last 20 issues for title match.
       const q = query(
        collection(db, "issues"),
        orderBy("createdAt", "desc"),
        limit(20)
      );
      const snapshot = await getDocs(q);
      const matches = snapshot.docs
        .map(d => d.data())
        .filter(i => i.title.toLowerCase().includes(title.toLowerCase()));
      
      setSimilarIssues(matches);
    };

    const timer = setTimeout(checkDuplicates, 500); // Debounce
    return () => clearTimeout(timer);
  }, [title]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const tagsArray = tags.split(",").map(t => t.trim()).filter(t => t !== "");

    await addDoc(collection(db, "issues"), {
      title,
      description,
      priority,
      status: "Open",
      assignedTo,
      dueDate,
      tags: tagsArray,
      createdBy: user.email,
      createdAt: serverTimestamp(),
      activity: [
        {
          text: `Issue created by ${user.email}`,
          createdAt: new Date().toISOString(), // store as ISO string for simpler array handling
        }
      ]
    });

    setTitle("");
    setDescription("");
    setAssignedTo("");
    setDueDate("");
    setTags("");
  };

  return (
    <div className="card fade-in" style={{ height: "fit-content" }}>
      <h3 style={{ fontSize: "16px", marginBottom: "16px", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
        Create New Issue
      </h3>
      
      <form onSubmit={handleSubmit} className="flex-col" style={{ gap: "12px" }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Issue Title <span style={{ color: "var(--danger-color)" }}>*</span></label>
          <input
            placeholder="e.g. Broken Layout on Mobile"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ marginBottom: 0 }}
          />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Description</label>
          <textarea
            placeholder="Describe the issue..."
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ minHeight: "100px", marginBottom: 0, fontFamily: "inherit" }}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
           <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              style={{ marginBottom: 0 }}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Assigned To</label>
            <input
              placeholder="e.g. name@company.com"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              style={{ marginBottom: 0 }}
            />
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
           <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              style={{ marginBottom: 0 }}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
             <label>Tags</label>
             <input
              placeholder="e.g. bug, ui"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              style={{ marginBottom: 0 }}
            />
          </div>
        </div>

        {similarIssues.length > 0 && (
          <div style={{ background: "#FFF0B3", padding: "12px", borderRadius: "4px", fontSize: "13px", border: "1px solid #FFC400" }}>
            <strong style={{ display: "block", marginBottom: "4px", color: "#172B4D" }}>Similar issues found:</strong>
            <ul style={{ margin: 0, paddingLeft: "20px", color: "#172B4D" }}>
              {similarIssues.map((issue, idx) => (
                <li key={idx}>{issue.title} <span style={{ fontSize: "11px", opacity: 0.8 }}>({issue.status})</span></li>
              ))}
            </ul>
          </div>
        )}

        <button type="submit" style={{ width: "100%", marginTop: "8px" }}>Create Issue</button>
      </form>
    </div>
  );
}
