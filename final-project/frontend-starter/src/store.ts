import { create } from "zustand";

interface UserStore {
  userId: string;
  setUserId: (id: string) => void;
}

export const useUserStore = create<UserStore>((set) => ({
  userId: "1",
  setUserId: (id) => set({ userId: id }),
}));

interface WorkspaceStore {
  selectedWorkspaceId: string | null;
  selectWorkspace: (id: string | null) => void;
}

export const useWorkspaceStore = create<WorkspaceStore>((set) => ({
  selectedWorkspaceId: null,
  selectWorkspace: (id) => set({ selectedWorkspaceId: id }),
}));
