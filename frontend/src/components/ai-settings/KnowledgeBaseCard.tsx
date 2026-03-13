import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Plus, Trash2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface KnowledgeSource {
  id: number;
  title: string;
  entries: number;
  updated: string;
}

interface Props {
  knowledgeSources: KnowledgeSource[];
  setKnowledgeSources: React.Dispatch<React.SetStateAction<KnowledgeSource[]>>;
}

export default function KnowledgeBaseCard(props: Props) {
  const [kbOpen, setKbOpen] = useState(false);
  const [kbSaving, setKbSaving] = useState(false);
  const [kbTab, setKbTab] = useState("text");
  const [kbForm, setKbForm] = useState({ title: "", content: "", url: "", fileName: "" });

  const handleAdd = async () => {
    if (!kbForm.title.trim()) {
      toast({ title: "Validation Error", description: "Title is required.", variant: "destructive" });
      return;
    }
    if (kbTab === "text" && !kbForm.content.trim()) {
      toast({ title: "Validation Error", description: "Content is required.", variant: "destructive" });
      return;
    }
    if (kbTab === "url" && !kbForm.url.trim()) {
      toast({ title: "Validation Error", description: "URL is required.", variant: "destructive" });
      return;
    }
    if (kbTab === "file" && !kbForm.fileName) {
      toast({ title: "Validation Error", description: "Please select a file.", variant: "destructive" });
      return;
    }
    setKbSaving(true);
    await new Promise((r) => setTimeout(r, 600));
    props.setKnowledgeSources((prev) => [{ id: Date.now(), title: kbForm.title, entries: 1, updated: "Just now" }, ...prev]);
    setKbSaving(false);
    setKbOpen(false);
    setKbForm({ title: "", content: "", url: "", fileName: "" });
    toast({ title: "Knowledge Source Added", description: `"${kbForm.title}" has been added.` });
  };

  return (
    <>
      <Card className="shadow-brand-sm lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" />
            Knowledge Base
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" className="w-full" onClick={() => setKbOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />Add Knowledge Source
          </Button>
          {props.knowledgeSources.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-3 rounded-lg border border-border">
              <div>
                <p className="font-medium text-sm text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.entries} entries · Updated {item.updated}</p>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => {
                props.setKnowledgeSources((prev) => prev.filter((k) => k.id !== item.id));
                toast({ title: "Removed", description: `"${item.title}" has been removed.` });
              }}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Dialog open={kbOpen} onOpenChange={setKbOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Knowledge Source</DialogTitle>
            <DialogDescription>Add content your AI agent can reference.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title <span className="text-destructive">*</span></Label>
              <Input placeholder="e.g. Property FAQ" value={kbForm.title} onChange={(e) => setKbForm({ ...kbForm, title: e.target.value })} />
            </div>
            <Tabs value={kbTab} onValueChange={setKbTab}>
              <TabsList className="w-full">
                <TabsTrigger value="text" className="flex-1">Manual Text</TabsTrigger>
                <TabsTrigger value="url" className="flex-1">Website URL</TabsTrigger>
                <TabsTrigger value="file" className="flex-1">Upload File</TabsTrigger>
              </TabsList>
              <TabsContent value="text" className="space-y-2 pt-2">
                <Label>Content <span className="text-destructive">*</span></Label>
                <Textarea rows={6} placeholder="Paste your knowledge content here..." value={kbForm.content} onChange={(e) => setKbForm({ ...kbForm, content: e.target.value })} />
              </TabsContent>
              <TabsContent value="url" className="space-y-2 pt-2">
                <Label>Website URL <span className="text-destructive">*</span></Label>
                <Input placeholder="https://example.com/faq" value={kbForm.url} onChange={(e) => setKbForm({ ...kbForm, url: e.target.value })} />
                <p className="text-xs text-muted-foreground">We'll extract content from this URL.</p>
              </TabsContent>
              <TabsContent value="file" className="space-y-2 pt-2">
                <Label>Upload File (PDF / DOC) <span className="text-destructive">*</span></Label>
                <Input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setKbForm({ ...kbForm, fileName: e.target.files?.[0]?.name || "" })} />
                {kbForm.fileName && <p className="text-xs text-muted-foreground">Selected: {kbForm.fileName}</p>}
              </TabsContent>
            </Tabs>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setKbOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={kbSaving}>{kbSaving ? "Saving..." : "Add Source"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
