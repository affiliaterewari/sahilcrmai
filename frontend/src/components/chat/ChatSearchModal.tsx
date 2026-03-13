import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { useState } from "react";

interface ChatMessage {
  id: number;
  from: string;
  text: string;
  time: string;
}

interface ChatSearchModalProps {
  open: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  onHighlight: (messageId: number) => void;
}

export default function ChatSearchModal({ open, onClose, messages, onHighlight }: ChatSearchModalProps) {
  const [query, setQuery] = useState("");

  const results = query.trim()
    ? messages.filter((m) => m.text && m.text.toLowerCase().includes(query.toLowerCase()))
    : [];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Search Messages</DialogTitle>
        </DialogHeader>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search in conversation..."
            className="pl-9 pr-9 h-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          {query && (
            <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
            </button>
          )}
        </div>
        <div className="max-h-[300px] overflow-y-auto space-y-2">
          {results.length === 0 && query.trim() && (
            <p className="text-xs text-muted-foreground text-center py-4">No messages found</p>
          )}
          {results.map((m) => (
            <div
              key={m.id}
              className="p-2 rounded-md hover:bg-muted/50 cursor-pointer transition-colors"
              onClick={() => { onHighlight(m.id); onClose(); }}
            >
              <p className="text-xs text-muted-foreground">{m.from === "ai" ? "Agent" : "Contact"} · {m.time}</p>
              <p className="text-sm text-foreground line-clamp-2">{m.text}</p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
