import { useEffect, useState } from "react";
import { NoteList } from "./components/NoteList";
import { UserSwitcher } from "./components/UserSwitcher";
import { WorkspaceSidebar } from "./components/WorkspaceSidebar";
import api from "./api";
import { useUserStore, useWorkspaceStore } from "./store";
import type { Workspace } from "./types";

export default function App() {
  const { userId } = useUserStore();
  const { selectedWorkspaceId } = useWorkspaceStore();
  const [selectedWorkspace, setSelectedWorkspace] = useState<Workspace | null>(null);

  useEffect(() => {
    if (!selectedWorkspaceId) {
      setSelectedWorkspace(null);
      return;
    }
    api.get("/workspaces").then((res) => {
      const ws = res.data.items.find((w: Workspace) => w.id === selectedWorkspaceId);
      setSelectedWorkspace(ws ?? null);
    }).catch(() => setSelectedWorkspace(null));
  }, [selectedWorkspaceId, userId]);

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", fontFamily: "system-ui, sans-serif" }}>
      <UserSwitcher />
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        <WorkspaceSidebar />
        {selectedWorkspace ? (
          <NoteList workspaceId={selectedWorkspace.id} workspaceName={selectedWorkspace.name} />
        ) : (
          <main style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#999", fontSize: 14 }}>
            Select or create a workspace to get started.
          </main>
        )}
      </div>
    </div>
  );
}
