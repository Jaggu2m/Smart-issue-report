import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { Link } from "react-router-dom";

export default function BoardView({ issues }) {
  // Derive columns from props directly
  const columns = {
    Open: issues.filter(i => i.status === "Open"),
    "In Progress": issues.filter(i => i.status === "In Progress"),
    Done: issues.filter(i => i.status === "Done")
  };

  const onDragEnd = async (result) => {
    if (!result.destination) return;
    
    const { source, destination, draggableId } = result;

    if (source.droppableId !== destination.droppableId) {
       // Ideally we would Optimistically Update here, but without local state mirroring the props, 
       // we rely on the parent to update 'issues' or Firestore real-time listener to fire back.
       // Since the parent (IssueList) passes 'issues' from a real-time listener, 
       // the update will reflect automatically shortly after the write.
       // For better UX with drag-drop libraries, local state is preferred, but to fix the lint 
       // and simplify, we will just trigger the write and let the listener update the UI.

      // Update Firestore
      await updateDoc(doc(db, "issues", draggableId), {
        status: destination.droppableId
      });
    }
  };

  return (
    <div style={{ display: "flex", gap: "16px", overflowX: "auto", paddingBottom: "20px" }}>
      <DragDropContext onDragEnd={onDragEnd}>
        {Object.entries(columns).map(([columnId, columnIssues]) => (
          <div key={columnId} style={{ minWidth: "280px", width: "320px", background: "#F4F5F7", padding: "8px", borderRadius: "6px" }}>
            <h3 style={{ 
              fontSize: "12px", textTransform: "uppercase", color: "var(--text-secondary)", 
              padding: "8px", marginBottom: "8px", display: "flex", justifyContent: "space-between" 
            }}>
              {columnId} <span style={{ background: "rgba(9,30,66,0.08)", padding: "0 6px", borderRadius: "10px" }}>{columnIssues.length}</span>
            </h3>
            <Droppable droppableId={columnId}>
              {(provided) => (
                <div 
                  {...provided.droppableProps} 
                  ref={provided.innerRef}
                  style={{ minHeight: "400px" }}
                >
                  {columnIssues.map((issue, index) => (
                    <Draggable key={issue.id} draggableId={issue.id} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          style={{
                            userSelect: "none",
                            padding: "12px",
                            margin: "0 0 8px 0",
                            backgroundColor: "white",
                            borderRadius: "3px",
                            boxShadow: snapshot.isDragging ? "0 5px 10px rgba(0,0,0,0.15)" : "0 1px 2px rgba(0,0,0,0.1)",
                            border: "1px solid var(--border-color)",
                            ...provided.draggableProps.style
                          }}
                        >
                          <Link to={`/issues/${issue.id}`} style={{ fontWeight: "600", color: "var(--text-main)", display: "block", marginBottom: "8px", fontSize: "14px" }}>
                             {issue.title}
                          </Link>
                          <div style={{ fontSize: "11px", color: "var(--text-secondary)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                             <span className={`badge-priority ${issue.priority.toLowerCase()}`} style={{ padding: "1px 6px", borderRadius: "3px" }}>{issue.priority}</span>
                             <div style={{ width: "20px", height: "20px", borderRadius: "50%", background: "#dfe1e6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "9px" }}>
                               {issue.assignedTo.substring(0,2).toUpperCase()}
                             </div>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </DragDropContext>
    </div>
  );
}
