import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { StickyNote, Plus, Pencil, Trash2, Check, X } from "lucide-react";
import { useState, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const authHeaders = () => ({
  "Content-Type": "application/json",
  ...(localStorage.getItem("token") ? { Authorization: `Bearer ${localStorage.getItem("token")}` } : {}),
});

interface InternalNotesProps {
  leadId: number | null;
}

export default function InternalNotes({ leadId }: InternalNotesProps) {
  const [notes, setNotes] = useState<{ id: number; text: string; author: string; time: string }[]>([]);
  const [newNote, setNewNote] = useState("");
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!leadId) { setNotes([]); return; }
    setLoading(true);
    fetch(`${API_URL}/api/leads/${leadId}/notes`, { headers: authHeaders() })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setNotes(Array.isArray(data) ? data : []))
      .catch(() => setNotes([]))
      .finally(() => setLoading(false));
  }, [leadId]);

  const handleAdd = async () => {
    if (!newNote.trim() || !leadId) return;
    try {
      const res = await fetch(`${API_URL}/api/leads/${leadId}/notes`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ text: newNote.trim() }),
      });
      if (res.ok) {
        const created = await res.json();
        setNotes((prev) => [{ id: created.id, text: created.text, author: created.author || "You", time: created.time || new Date().toISOString() }, ...prev]);
        setNewNote("");
        setAdding(false);
      }
    } catch {
      // ignore
    }
  };

  const handleStartEdit = (noteId: number, text: string) => {
    setEditingId(noteId);
    setEditText(text);
  };

  const handleSaveEdit = () => {
    if (editingId === null || !editText.trim()) return;
    setNotes((prev) => prev.map((n) => (n.id === editingId ? { ...n, text: editText.trim() } : n)));
    setEditingId(null);
    setEditText("");
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-3 border-b border-border">
        <div className="flex items-center gap-1.5">
          <StickyNote className="h-4 w-4 text-warning" />
          <span className="font-semibold text-sm text-foreground">Internal Notes</span>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setAdding(!adding)}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      {adding && (
        <div className="p-3 border-b border-border space-y-2">
          <Textarea
            placeholder="Add a private note..."
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            className="text-sm min-h-[60px]"
          />
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" size="sm" onClick={() => { setAdding(false); setNewNote(""); }}>Cancel</Button>
            <Button size="sm" onClick={handleAdd} disabled={!newNote.trim()}>Save Note</Button>
          </div>
        </div>
      )}
      <ScrollArea className="flex-1 p-3">
        {loading ? (
          <p className="text-xs text-muted-foreground text-center py-4">Loading notes...</p>
        ) : notes.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">No notes yet</p>
        ) : (
          <div className="space-y-3">
            {notes.map((n) => (
              <div key={n.id} className="bg-warning/5 border border-warning/20 rounded-md p-2.5">
                {editingId === n.id ? (
                  <div className="space-y-2">
                    <Textarea value={editText} onChange={(e) => setEditText(e.target.value)} className="text-sm min-h-[40px]" />
                    <div className="flex gap-1 justify-end">
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setEditingId(null)}><X className="h-3 w-3" /></Button>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleSaveEdit}><Check className="h-3 w-3" /></Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-foreground">{n.text}</p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-muted-foreground">{n.author} · {n.time}</p>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => handleStartEdit(n.id, n.text)}><Pencil className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => setNotes((prev) => prev.filter((x) => x.id !== n.id))}><Trash2 className="h-3 w-3" /></Button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
