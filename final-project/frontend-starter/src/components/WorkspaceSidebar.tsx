import { useEffect, useState } from "react";
import api from "../api";
import { useUserStore, useWorkspaceStore } from "../store";
import type { Workspace } from "../types";

export function WorkspaceSidebar() {
  const { userId } = useUserStore();
  const { selectedWorkspaceId, selectWorkspace } = useWorkspaceStore();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);

  const fetchWorkspaces = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/workspaces");
      setWorkspaces(res.data.items);
    } catch {
      setError("Failed to load workspaces");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkspaces();
  }, [userId]);

  const createWorkspace = async () => {
    const name = newName.trim();
    if (!name) return;
    setCreating(true);
    setCreateError(null);
    try {
      const res = await api.post("/workspaces", { name });
      setWorkspaces((prev) => [res.data, ...prev]);
      setNewName("");
      selectWorkspace(res.data.id);
    } catch (err: any) {
      setCreateError(err.response?.data?.message ?? "Failed to create workspace");
    } finally {
      setCreating(false);
    }
  };

  return (
    <aside style={{ width: 220, borderRight: "1px solid #e0e0e0", display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ padding: "12px 16px", borderBottom: "1px solid #e0e0e0", fontWeight: 600, fontSize: 14 }}>
        Workspaces
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
        {loading && <p style={{ padding: "8px 16px", color: "#999", fontSize: 13 }}>Loading…</p>}
        {error && <p style={{ padding: "8px 16px", color: "#c00", fontSize: 13 }}>{error}</p>}
        {!loading && !error && workspaces.length === 0 && (
          <p style={{ padding: "8px 16px", color: "#999", fontSize: 13 }}>No workspaces yet.</p>
        )}
        {workspaces.map((ws) => (
          <button
            key={ws.id}
            onClick={() => selectWorkspace(ws.id)}
            style={{
              display: "block", width: "100%", textAlign: "left",
              padding: "8px 16px", fontSize: 13, cursor: "pointer", border: "none",
              background: selectedWorkspaceId === ws.id ? "#e8f0fe" : "transparent",
              color: selectedWorkspaceId === ws.id ? "#1a56db" : "#333",
              fontWeight: selectedWorkspaceId === ws.id ? 600 : 400,
            }}
          >
            {ws.name.length > 22 ? ws.name.slice(0, 22) + "…" : ws.name}
          </button>
        ))}
      </div>

      <div style={{ padding: "12px 16px", borderTop: "1px solid #e0e0e0" }}>
        <input
          placeholder="New workspace name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && createWorkspace()}
          style={{ width: "100%", padding: "5px 8px", fontSize: 13, border: "1px solid #ccc", borderRadius: 4, boxSizing: "border-box", marginBottom: 6 }}
        />
        {createError && <p style={{ color: "#c00", fontSize: 12, margin: "0 0 4px" }}>{createError}</p>}
        <button
          onClick={createWorkspace}
          disabled={creating || !newName.trim()}
          style={{ width: "100%", padding: "6px", fontSize: 13, cursor: "pointer", borderRadius: 4, border: "1px solid #ccc", background: creating ? "#eee" : "#fff" }}
        >
          {creating ? "Creating…" : "+ New workspace"}
        </button>
      </div>
    </aside>
  );
}
