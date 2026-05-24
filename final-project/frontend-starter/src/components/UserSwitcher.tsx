import { useState } from "react";
import { useUserStore } from "../store";
import { useWorkspaceStore } from "../store";

export function UserSwitcher() {
  const { userId, setUserId } = useUserStore();
  const { selectWorkspace } = useWorkspaceStore();
  const [input, setInput] = useState(userId);

  const apply = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setUserId(trimmed);
    selectWorkspace(null); // Reset selection on user switch
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", background: "#f8f8f8", borderBottom: "1px solid #e0e0e0" }}>
      <span style={{ fontSize: 13, color: "#666" }}>User ID:</span>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && apply()}
        style={{ width: 80, padding: "3px 6px", fontSize: 13, border: "1px solid #ccc", borderRadius: 4 }}
      />
      <button onClick={apply} style={{ padding: "3px 10px", fontSize: 13, cursor: "pointer" }}>
        Switch
      </button>
      <span style={{ fontSize: 12, color: "#999" }}>Active: <strong>{userId}</strong></span>
    </div>
  );
}
