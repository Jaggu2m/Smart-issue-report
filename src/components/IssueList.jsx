import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { getAuth } from "firebase/auth";
import IssueCard from "./IssueCard";
import BoardView from "./BoardView";

export default function IssueList({ setIssuesParent }) {
  const [issues, setIssues] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showMyIssues, setShowMyIssues] = useState(false);
  const [viewMode, setViewMode] = useState("list");
  
  const auth = getAuth();
  const user = auth.currentUser;

  // Saved Filters Logic
  const initialSaved = JSON.parse(localStorage.getItem("savedFilters") || "[]");
  const [savedFilters, setSavedFilters] = useState(initialSaved);

  const saveCurrentFilter = () => {
    const newFilter = {
      name: `Filter ${savedFilters.length + 1}`,
      status: statusFilter,
      priority: priorityFilter,
      search: searchQuery
    };
    const updated = [...savedFilters, newFilter];
    setSavedFilters(updated);
    localStorage.setItem("savedFilters", JSON.stringify(updated));
  };

  const applyFilter = (filter) => {
    setStatusFilter(filter.status);
    setPriorityFilter(filter.priority);
    setSearchQuery(filter.search);
  };

  useEffect(() => {
    const q = query(
      collection(db, "issues"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedIssues = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setIssues(fetchedIssues);
      if (setIssuesParent) setIssuesParent(fetchedIssues);
    });

    return () => unsubscribe();
  }, [setIssuesParent]);

  const filteredIssues = issues.filter((issue) => {
    const statusMatch =
      statusFilter === "All" || issue.status === statusFilter;
    const priorityMatch =
      priorityFilter === "All" || issue.priority === priorityFilter;
    const searchMatch = issue.title.toLowerCase().includes(searchQuery.toLowerCase());
    const myIssueMatch = showMyIssues ? issue.assignedTo === user.email : true;

    return statusMatch && priorityMatch && searchMatch && myIssueMatch;
  });

  return (
    <div>
      <h3>Issues</h3>

      {/* Saved Filters Controls */}
      <div style={{ marginBottom: "10px", padding: "10px", background: "#f5f5f5" }}>
        <strong>Saved Filters: </strong>
        {savedFilters.map((f, i) => (
          <button key={i} onClick={() => applyFilter(f)} style={{ marginRight: "5px" }}>
            {f.name}
          </button>
        ))}
        <button onClick={saveCurrentFilter} style={{ marginLeft: "10px" }}>+ Save Current</button>
      </div>

      {/* Filters and Search - Styled Toolbar */}
      <div className="card" style={{ 
         padding: "16px 24px", 
         display: "flex", 
         flexWrap: "wrap", 
         justifyContent: "space-between", 
         alignItems: "center", 
         gap: "24px",
         border: "0",
         boxShadow: "var(--shadow-md)"
      }}>
        <div style={{ display: "flex", gap: "16px", alignItems: "center", flex: 1, flexWrap: "wrap" }}>
           {/* Search with Icon Visual (simulated) */}
           <div style={{ position: "relative" }}>
             <input
                type="text"
                placeholder="🔍 Search issues..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ 
                   margin: 0, width: "240px", 
                   paddingLeft: "12px", borderRadius: "20px",
                   border: "1px solid var(--border-color)",
                   boxShadow: "none", background: "var(--bg-body)"
                }}
             />
           </div>

           <div style={{ display: "flex", gap: "12px" }}>
            <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ margin: 0, width: "140px", borderRadius: "8px", cursor: "pointer" }}
            >
                <option value="All">All Status</option>
                <option>Open</option>
                <option>In Progress</option>
                <option>Done</option>
            </select>

            <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                style={{ margin: 0, width: "140px", borderRadius: "8px", cursor: "pointer" }}
            >
                <option value="All">All Priority</option>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
            </select>
          </div>
          
           <label style={{ 
              display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", cursor: "pointer", 
              background: showMyIssues ? "var(--primary-color)" : "transparent",
              color: showMyIssues ? "white" : "var(--text-secondary)",
              padding: "6px 12px", borderRadius: "20px", transition: "all 0.2s",
              border: showMyIssues ? "1px solid var(--primary-color)" : "1px solid var(--border-color)"
            }}>
            <input 
              type="checkbox" 
              checked={showMyIssues}
              onChange={(e) => setShowMyIssues(e.target.checked)}
              style={{ display: "none" }} 
            /> 
            {showMyIssues ? "✓ My Issues" : "My Issues"}
          </label>
        </div>

        {/* Segmented Control for View Mode */}
        <div style={{ 
           display: "flex", background: "var(--bg-body)", 
           padding: "4px", borderRadius: "8px", border: "1px solid var(--border-color)" 
        }}>
           <button 
             onClick={() => setViewMode("list")} 
             style={{ 
               background: viewMode === "list" ? "white" : "transparent",
               color: viewMode === "list" ? "var(--primary-color)" : "var(--text-secondary)",
               boxShadow: viewMode === "list" ? "0 1px 2px rgba(0,0,0,0.1)" : "none",
               padding: "4px 12px", height: "28px", fontSize: "12px"
             }}
           >
             List
           </button>
           <button 
             onClick={() => setViewMode("board")}
             style={{ 
               background: viewMode === "board" ? "white" : "transparent",
               color: viewMode === "board" ? "var(--primary-color)" : "var(--text-secondary)",
               boxShadow: viewMode === "board" ? "0 1px 2px rgba(0,0,0,0.1)" : "none",
               padding: "4px 12px", height: "28px", fontSize: "12px"
             }}
           >
             Board
           </button>
        </div>
      </div>

      {/* Issue List or Board */}
      {filteredIssues.length === 0 && (
         <div style={{ textAlign: "center", padding: "40px", color: "var(--text-secondary)" }}>
            No issues found matching your filters.
         </div>
      )}

      {viewMode === "list" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          {filteredIssues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      ) : (
        <BoardView issues={filteredIssues} />
      )}
    </div>
  );
}
