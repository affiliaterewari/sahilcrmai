import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export interface Note {
  id: number;
  text: string;
  time: string;
  author: string;
}

interface NotesContextType {
  getNotes: (contactId: number) => Note[];
  addNote: (contactId: number, text: string) => void;
  updateNote: (contactId: number, noteId: number, text: string) => void;
  deleteNote: (contactId: number, noteId: number) => void;
}

const NotesContext = createContext<NotesContextType | undefined>(undefined);

const initialNotes: Record<number, Note[]> = {
  0: [
    { id: 1, text: "Client interested in 3BHK but budget slightly lower.", time: "Today, 10:45 AM", author: "You" },
    { id: 2, text: "Follow up after site visit on Saturday.", time: "Today, 11:00 AM", author: "You" },
  ],
  1: [{ id: 1, text: "Requested floor plan via Instagram DM.", time: "Today, 9:30 AM", author: "You" }],
};

export function NotesProvider({ children }: { children: ReactNode }) {
  const [allNotes, setAllNotes] = useState<Record<number, Note[]>>(initialNotes);

  const getNotes = useCallback((contactId: number) => allNotes[contactId] || [], [allNotes]);

  const addNote = useCallback((contactId: number, text: string) => {
    const now = new Date();
    const time = `Today, ${now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    const note: Note = { id: Date.now(), text: text.trim(), time, author: "You" };
    setAllNotes((prev) => ({ ...prev, [contactId]: [...(prev[contactId] || []), note] }));
  }, []);

  const updateNote = useCallback((contactId: number, noteId: number, text: string) => {
    setAllNotes((prev) => ({
      ...prev,
      [contactId]: (prev[contactId] || []).map((n) => n.id === noteId ? { ...n, text } : n),
    }));
  }, []);

  const deleteNote = useCallback((contactId: number, noteId: number) => {
    setAllNotes((prev) => ({
      ...prev,
      [contactId]: (prev[contactId] || []).filter((n) => n.id !== noteId),
    }));
  }, []);

  return (
    <NotesContext.Provider value={{ getNotes, addNote, updateNote, deleteNote }}>
      {children}
    </NotesContext.Provider>
  );
}

export function useNotes() {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error("useNotes must be used within NotesProvider");
  return ctx;
}
