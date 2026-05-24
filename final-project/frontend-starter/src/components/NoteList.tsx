import { useCallback, useEffect, useRef, useState } from "react";
import api from "../api";
import type { Note } from "../types";

interface Props {
  workspaceId: string;
  workspaceName: string;
}

const DEBOUNCE_MS = 300;

function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function NoteList({ workspaceId, workspaceName }: Props) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchNotes = useCallback(async (q: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/workspaces/${workspaceId}/notes`, { params: { search: q, pageSize: 20 } });
      setNotes(res.data.items);
      setTotal(res.data.total);
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Failed to load notes");
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    fetchNotes("");
    setSearch("");
    setShowCreateForm(false);
  }, [workspaceId]);

  const handleSearch = (value: string) => {
    setSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchNotes(value), DEBOUNCE_MS);
  };

  const createNote = async () => {
    const title = newTitle.trim();
    const content = newContent.trim();
    if (!title || !content) return;
    setCreating(true);
    setCreateError(null);
    try {
      const res = await api.post(`/workspaces/${workspaceId}/notes`, { title, content });
      setNotes((prev) => [res.data, ...prev]);
      setTotal((t) => t + 1);
      setNewTitle("");
      setNewContent("");
      setShowCreateForm(false);
    } catch (err: any) {
      setCreateError(err.response?.data?.message ?? "Failed to create note");
    } finally {
      setCreating(false);
    }
  };

  const deleteNote = async (note: Note) => {
    if (!window.confirm(`Delete "${note.title}"?`)) return;
    try {
      await api.delete(`/workspaces/${workspaceId}/notes/${note.id}`);
      setNotes((prev) => prev.filter((n) => n.id !== note.id));
      setTotal((t) => t - 1);
    } catch (err: any) {
      alert(err.response?.data?.message ?? "Failed to delete note");
    }
  };

  const startEdit = (note: Note) => {
    setEditingNote(note);
    setEditTitle(note.title);
    setEditContent(note.content);
    setEditError(null);
  };

  const saveEdit = async () => {
    if (!editingNote) return;
    setEditError(null);
    try {
      const res = await api.patch(`/workspaces/${workspaceId}/notes/${editingNote.id}`, {
        title: editTitle.trim(),
        content: editContent.trim(),
      });
      setNotes((prev) => prev.map((n) => (n.id === editingNote.id ? res.data : n)));
      setEditingNote(null);
    } catch (err: any) {
      setEditError(err.response?.data?.message ?? "Failed to update note");
    }
  };

  return (
    <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ padding: "12px 20px", borderBottom: "1px solid #e0e0e0", fontWeight: 600, fontSize: 14 }}>
        Notes — {workspaceName}
      </div>

      <div style={{ padding: "12px 20px", borderBottom: "1px solid #eee" }}>
        <input
          placeholder="🔍 Search notes…"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          style={{ width: "100%", padding: "7px 10px", fontSize: 14, border: "1px solid #ccc", borderRadius: 6, boxSizing: "border-box" }}
        />
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "12px 20px" }}>
        {loading && <p style={{ color: "#999", fontSize: 13 }}>Loading…</p>}
        {error && <p style={{ color: "#c00", fontSize: 13 }}>{error}</p>}
        {!loading && !error && notes.length === 0 && (
          <p style={{ color: "#999", fontSize: 13 }}>{search ? "No notes match your search." : "No notes yet. Create the first one!"}</p>
        )}
        {notes.map((note) => (
          <div key={note.id} style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 8, padding: "12px 16px", marginBottom: 10 }}>
            {editingNote?.id === note.id ? (
              <div>
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  style={{ width: "100%", fontWeight: 600, fontSize: 14, padding: "4px 6px", border: "1px solid #ccc", borderRadius: 4, boxSizing: "border-box", marginBottom: 6 }}
                />
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  rows={4}
                  style={{ width: "100%", fontSize: 13, padding: "4px 6px", border: "1px solid #ccc", borderRadius: 4, boxSizing: "border-box", resize: "vertical" }}
                />
                {editError && <p style={{ color: "#c00", fontSize: 12, margin: "4px 0" }}>{editError}</p>}
                <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                  <button onClick={saveEdit} style={{ fontSize: 13, padding: "4px 12px", cursor: "pointer" }}>Save</button>
                  <button onClick={() => setEditingNote(null)} style={{ fontSize: 13, padding: "4px 12px", cursor: "pointer" }}>Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <strong style={{ fontSize: 14 }}>{note.title}</strong>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button onClick={() => startEdit(note)} style={{ fontSize: 12, padding: "2px 8px", cursor: "pointer", border: "1px solid #ccc", borderRadius: 4, background: "#fff" }}>Edit</button>
                    <button onClick={() => deleteNote(note)} style={{ fontSize: 12, padding: "2px 8px", cursor: "pointer", border: "1px solid #f99", borderRadius: 4, color: "#c00", background: "#fff" }}>Delete</button>
                  </div>
                </div>
                <p style={{ fontSize: 12, color: "#999", margin: "2px 0 6px" }}>{timeAgo(note.createdAt)}</p>
                <p style={{ fontSize: 13, color: "#444", margin: 0, whiteSpace: "pre-wrap" }}>{note.content}</p>
              </>
            )}
          </div>
        ))}
        {!loading && total > notes.length && (
          <p style={{ fontSize: 12, color: "#999" }}>{total - notes.length} more notes — refine your search to find them</p>
        )}
      </div>

      <div style={{ padding: "12px 20px", borderTop: "1px solid #eee" }}>
        {showCreateForm ? (
          <div>
            <input
              placeholder="Title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              style={{ width: "100%", padding: "6px 8px", fontSize: 13, border: "1px solid #ccc", borderRadius: 4, boxSizing: "border-box", marginBottom: 6 }}
            />
            <textarea
              placeholder="Content…"
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              rows={3}
              style={{ width: "100%", padding: "6px 8px", fontSize: 13, border: "1px solid #ccc", borderRadius: 4, boxSizing: "border-box", resize: "vertical", marginBottom: 6 }}
            />
            {createError && <p style={{ color: "#c00", fontSize: 12, margin: "0 0 6px" }}>{createError}</p>}
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={createNote} disabled={creating} style={{ fontSize: 13, padding: "5px 14px", cursor: "pointer" }}>
                {creating ? "Creating…" : "Create"}
              </button>
              <button onClick={() => { setShowCreateForm(false); setCreateError(null); }} style={{ fontSize: 13, padding: "5px 14px", cursor: "pointer" }}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowCreateForm(true)}
            style={{ fontSize: 13, padding: "6px 16px", cursor: "pointer", borderRadius: 4, border: "1px solid #ccc" }}
          >
            + New note
          </button>
        )}
      </div>
    </main>
  );
}
