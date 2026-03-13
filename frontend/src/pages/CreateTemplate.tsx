import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import {
  Phone, Globe, MessageSquare, Image, Video, FileText,
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight,
  List, ListOrdered, Smile, Upload, X, Strikethrough, Type, Trash2, ArrowLeft, Plus, Variable,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

interface TemplateButton {
  type: "quick_reply" | "call" | "url";
  text: string;
  value: string;
}

interface TemplateVariable {
  variable: string;
  description: string;
  exampleValue: string;
}

type TemplateType = "Text" | "Image" | "Video" | "Document" | "Location";

const languages = ["English", "Hindi", "Marathi", "Tamil", "Telugu", "Bengali"];
const categories = ["Utility", "Marketing", "Authentication"] as const;
const types: TemplateType[] = ["Text", "Image", "Video", "Document", "Location"];

const purposesByCategory: Record<string, string[]> = {
  Utility: [
    "Lead Follow Up",
    "Appointment Reminder",
    "Payment Reminder",
    "Booking Confirmation",
    "Order Update",
    "Customer Support Reply"
  ],
  Marketing: [
    "Promotion / Offer",
    "Festival Greeting",
    "Product Launch",
    "Service Promotion",
    "Event Announcement"
  ],
  Authentication: [
    "OTP Verification",
    "Login Verification",
    "Account Verification",
    "Password Reset Code"
  ]
};

const EMOJI_LIST = ["😊", "😂", "❤️", "👍", "🎉", "🔥", "✅", "⭐", "🏠", "📞", "📧", "🏗️", "💰", "📍", "🎯", "🚀", "💡", "📋", "🤝", "👋", "🙏", "💪", "🎊", "🏢", "🛒"];

// Predefined variable suggestions
const VARIABLE_SUGGESTIONS = [
  { label: "Customer Name", variable: "{{1}}", defaultDescription: "Customer Name", defaultExample: "Rahul" },
  { label: "Property Name", variable: "{{2}}", defaultDescription: "Property Name", defaultExample: "Green Valley Villa" },
  { label: "Visit Date", variable: "{{3}}", defaultDescription: "Visit Date", defaultExample: "15 March 2024" },
  { label: "Agent Name", variable: "{{4}}", defaultDescription: "Agent Name", defaultExample: "Priya Sharma" },
  { label: "Amount", variable: "{{5}}", defaultDescription: "Amount", defaultExample: "₹50,00,000" },
  { label: "Location", variable: "{{6}}", defaultDescription: "Location", defaultExample: "Mumbai" },
];

// Default descriptions and examples for auto-detected variables
const DEFAULT_VARIABLE_DATA: Record<string, { description: string; example: string }> = {
  "{{1}}": { description: "Customer Name", example: "Rahul" },
  "{{2}}": { description: "Property Name", example: "Green Valley Villa" },
  "{{3}}": { description: "Visit Date", example: "15 March 2024" },
  "{{4}}": { description: "Agent Name", example: "Priya Sharma" },
  "{{5}}": { description: "Amount", example: "₹50,00,000" },
  "{{6}}": { description: "Location", example: "Mumbai" },
  "{{7}}": { description: "Reference Number", example: "REF-2024-001" },
  "{{8}}": { description: "Company Name", example: "RealAI Properties" },
  "{{9}}": { description: "Phone Number", example: "+91 98765 43210" },
  "{{10}}": { description: "Email", example: "contact@example.com" },
};

const typeIcons: Record<TemplateType, typeof MessageSquare> = {
  Text: MessageSquare, Image, Video, Document: FileText, Location: MessageSquare,
};

function formatWhatsAppText(text: string): string {
  return text
    .replace(/\*(.*?)\*/g, "<strong>$1</strong>")
    .replace(/_(.*?)_/g, "<em>$1</em>")
    .replace(/~(.*?)~/g, "<del>$1</del>");
}

interface MediaFile { name: string; url: string; fileType: string; }

export default function CreateTemplate() {
  const navigate = useNavigate();
  const location = useLocation();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mediaInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({ name: "", language: "", category: "" as string, type: "" as string, content: "", purpose: "" });
  const [buttons, setButtons] = useState<TemplateButton[]>([]);
  const [media, setMedia] = useState<MediaFile | null>(null);
  const [variables, setVariables] = useState<TemplateVariable[]>([]);
  const [isInsertOpen, setIsInsertOpen] = useState(false);

  // Detect variables from content
  const detectedVariables = useMemo(() => {
    const regex = /\{\{(\d+)\}\}/g;
    const matches = form.content.match(regex) || [];
    const unique = [...new Set(matches)];
    // Sort by number
    return unique.sort((a, b) => {
      const numA = parseInt(a.replace(/\D/g, ""));
      const numB = parseInt(b.replace(/\D/g, ""));
      return numA - numB;
    });
  }, [form.content]);

  // Sync variables state with detected variables
  useEffect(() => {
    setVariables(prev => {
      const newVariables: TemplateVariable[] = [];
      
      for (const varStr of detectedVariables) {
        const existing = prev.find(v => v.variable === varStr);
        if (existing) {
          newVariables.push(existing);
        } else {
          const defaults = DEFAULT_VARIABLE_DATA[varStr] || { description: "", example: "" };
          newVariables.push({
            variable: varStr,
            description: defaults.description,
            exampleValue: defaults.example,
          });
        }
      }
      
      return newVariables;
    });
  }, [detectedVariables]);

  // Get preview text with variables replaced by example values
  const previewTextWithVariables = useMemo(() => {
    let previewText = form.content;
    for (const v of variables) {
      if (v.exampleValue) {
        previewText = previewText.replace(new RegExp(v.variable.replace(/[{}]/g, "\\$&"), "g"), v.exampleValue);
      }
    }
    return previewText;
  }, [form.content, variables]);

  // Pre-fill form when coming from Template Library or AI Generator
  useEffect(() => {
    const state = location.state as { templateData?: { name: string; category: string; language: string; type: string; content: string; purpose?: string; buttons: TemplateButton[] } } | null;
    if (state?.templateData) {
      const { name, category, language, type, content, purpose, buttons: templateButtons } = state.templateData;
      setForm({
        name: name || "",
        category: category || "",
        language: language || "",
        type: type || "Text",
        content: content || "",
        purpose: purpose || "",
      });
      if (templateButtons && templateButtons.length > 0) {
        setButtons(templateButtons);
      }
      toast({ title: "Template loaded", description: "Form pre-filled with template data" });
    }
  }, [location.state]);

  // Reset purpose when category changes
  useEffect(() => {
    if (form.category && form.purpose) {
      const availablePurposes = purposesByCategory[form.category] || [];
      if (!availablePurposes.includes(form.purpose)) {
        setForm(f => ({ ...f, purpose: "" }));
      }
    }
  }, [form.category, form.purpose]);

  const hasMedia = form.type === "Image" || form.type === "Video" || form.type === "Document";
  const mediaAccept = form.type === "Image" ? "image/*" : form.type === "Video" ? "video/*" : ".pdf,.doc,.docx,.xls,.xlsx";
  const availablePurposes = form.category ? purposesByCategory[form.category] || [] : [];

  // Variable management
  const updateVariable = (variable: string, field: "description" | "exampleValue", value: string) => {
    setVariables(prev =>
      prev.map(v => v.variable === variable ? { ...v, [field]: value } : v)
    );
  };

  const getNextVariableNumber = () => {
    if (detectedVariables.length === 0) return 1;
    const numbers = detectedVariables.map(v => parseInt(v.replace(/\D/g, "")));
    return Math.max(...numbers) + 1;
  };

  const availableSuggestions = VARIABLE_SUGGESTIONS.filter(s => {
    const num = parseInt(s.variable.replace(/\D/g, ""));
    return num <= getNextVariableNumber();
  });

  const handleInsertVariable = (variable: string) => {
    insertAtCursor(variable);
    setIsInsertOpen(false);
  };

  const addButton = (type: TemplateButton["type"]) => { if (buttons.length >= 3) return; setButtons([...buttons, { type, text: "", value: "" }]); };
  const updateButton = (i: number, field: keyof TemplateButton, val: string) => { setButtons(buttons.map((b, idx) => idx === i ? { ...b, [field]: val } : b)); };
  const removeButton = (i: number) => setButtons(buttons.filter((_, idx) => idx !== i));

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setMedia({ name: file.name, url, fileType: file.type });
    toast({ title: "Media uploaded", description: file.name });
    if (mediaInputRef.current) mediaInputRef.current.value = "";
  };

  const wrapSelection = useCallback((wrapper: string) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const text = form.content;
    if (start !== end) {
      const selected = text.substring(start, end);
      const newText = text.substring(0, start) + wrapper + selected + wrapper + text.substring(end);
      setForm(f => ({ ...f, content: newText }));
      setTimeout(() => { ta.focus(); ta.setSelectionRange(start + wrapper.length, end + wrapper.length); }, 0);
    } else {
      const placeholder = "text";
      const newText = text.substring(0, start) + wrapper + placeholder + wrapper + text.substring(end);
      setForm(f => ({ ...f, content: newText }));
      setTimeout(() => { ta.focus(); ta.setSelectionRange(start + wrapper.length, start + wrapper.length + placeholder.length); }, 0);
    }
  }, [form.content]);

  const insertAtCursor = useCallback((insertText: string) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const text = form.content;
    const newText = text.substring(0, start) + insertText + text.substring(end);
    setForm(f => ({ ...f, content: newText }));
    setTimeout(() => { ta.focus(); ta.setSelectionRange(start + insertText.length, start + insertText.length); }, 0);
  }, [form.content]);

  const insertList = useCallback((ordered: boolean) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const text = form.content;
    const selected = text.substring(start, end);
    const lines = selected ? selected.split("\n") : [""];
    const formatted = lines.map((line, i) => ordered ? `${i + 1}. ${line}` : `• ${line}`).join("\n");
    const prefix = start > 0 && text[start - 1] !== "\n" ? "\n" : "";
    const newText = text.substring(0, start) + prefix + formatted + text.substring(end);
    setForm(f => ({ ...f, content: newText }));
    setTimeout(() => { ta.focus(); }, 0);
  }, [form.content]);

  // const handleSubmit = () => {
  //   if (!form.name || !form.language || !form.category || !form.purpose || !form.type || !form.content) {
  //     toast({ title: "Missing fields", description: "Please fill all required fields.", variant: "destructive" });
  //     return;
  //   }
  //   toast({ title: "Template submitted", description: "Your template is pending Meta review." });
  //   navigate("/whatsapp/templates");
  // };
  const handleSubmit = async () => {

    if (!form.name || !form.language || !form.category || !form.purpose || !form.type || !form.content) {
      toast({
        title: "Missing fields",
        description: "Please fill all required fields.",
        variant: "destructive"
      });
      return;
    }
  
    try {
  
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...form,
          variables,
          buttons,
          media
        })
      });
  
      const data = await res.json();
  
      if (data.success) {
  
        toast({
          title: "Template created",
          description: "Your template is pending Meta review."
        });
  
        navigate("/whatsapp/templates");
  
      } else {
  
        toast({
          title: "Error",
          description: "Failed to create template",
          variant: "destructive"
        });
  
      }
  
    } catch (error) {
  
      console.error(error);
  
      toast({
        title: "Error",
        description: "Server error",
        variant: "destructive"
      });
  
    }
  
  };


  // code ends here

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/whatsapp/templates")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Create Template</h1>
          <p className="text-sm text-muted-foreground">WhatsApp Templates › Create Template</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Form */}
            <div className="space-y-4">
              <div><Label>Template Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. welcome_message" /></div>
              <div><Label>Language *</Label>
                <Select value={form.language} onValueChange={(v) => setForm({ ...form, language: v })}>
                  <SelectTrigger><SelectValue placeholder="Select language" /></SelectTrigger>
                  <SelectContent>{languages.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Category *</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>{categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Template Purpose *</Label>
                <Select value={form.purpose} onValueChange={(v) => setForm({ ...form, purpose: v })} disabled={!form.category}>
                  <SelectTrigger><SelectValue placeholder={form.category ? "Select purpose" : "Select category first"} /></SelectTrigger>
                  <SelectContent>{availablePurposes.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Type *</Label>
                <Select value={form.type} onValueChange={(v) => { setForm({ ...form, type: v }); setMedia(null); }}>
                  <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>{types.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>

              {hasMedia && (
                <div className="space-y-2">
                  <Label>Upload Media *</Label>
                  <input ref={mediaInputRef} type="file" accept={mediaAccept} className="hidden" onChange={handleMediaUpload} />
                  {!media ? (
                    <div onClick={() => mediaInputRef.current?.click()} className="border-2 border-dashed border-border rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-colors">
                      <Upload className="h-6 w-6 text-muted-foreground mx-auto mb-1" />
                      <p className="text-sm text-muted-foreground">Click to upload {form.type === "Image" ? "an image" : form.type === "Video" ? "a video" : "a document"}</p>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between bg-muted rounded-lg p-3">
                      <div className="flex items-center gap-2 min-w-0">
                        {form.type === "Image" && <Image className="h-4 w-4 text-primary shrink-0" />}
                        {form.type === "Video" && <Video className="h-4 w-4 text-primary shrink-0" />}
                        {form.type === "Document" && <FileText className="h-4 w-4 text-primary shrink-0" />}
                        <span className="text-sm font-medium text-foreground truncate">{media.name}</span>
                      </div>
                      <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => setMedia(null)}><X className="h-3 w-3" /></Button>
                    </div>
                  )}
                </div>
              )}

              {/* Rich Text Editor */}
              <div className="space-y-2">
                <Label>Message Content *</Label>
                <div className="flex flex-wrap items-center gap-0.5 border border-border rounded-t-md p-1.5 bg-muted/50">
                  <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => wrapSelection("*")}><Bold className="h-3.5 w-3.5" /></Button>
                  <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => wrapSelection("_")}><Italic className="h-3.5 w-3.5" /></Button>
                  <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => wrapSelection("_")}><Underline className="h-3.5 w-3.5" /></Button>
                  <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => wrapSelection("~")}><Strikethrough className="h-3.5 w-3.5" /></Button>
                  <div className="w-px h-5 bg-border mx-1" />
                  <Button type="button" variant="ghost" size="icon" className="h-7 w-7" title="Small text" onClick={() => {}}><Type className="h-3 w-3" /></Button>
                  <Button type="button" variant="ghost" size="icon" className="h-7 w-7" title="Normal text" onClick={() => {}}><Type className="h-3.5 w-3.5" /></Button>
                  <Button type="button" variant="ghost" size="icon" className="h-7 w-7" title="Large text" onClick={() => {}}><Type className="h-4.5 w-4.5" /></Button>
                  <div className="w-px h-5 bg-border mx-1" />
                  <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => {}}><AlignLeft className="h-3.5 w-3.5" /></Button>
                  <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => {}}><AlignCenter className="h-3.5 w-3.5" /></Button>
                  <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => {}}><AlignRight className="h-3.5 w-3.5" /></Button>
                  <div className="w-px h-5 bg-border mx-1" />
                  <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => insertList(false)}><List className="h-3.5 w-3.5" /></Button>
                  <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => insertList(true)}><ListOrdered className="h-3.5 w-3.5" /></Button>
                  <div className="w-px h-5 bg-border mx-1" />
                  <Button type="button" variant="ghost" size="sm" className="h-7 px-1.5 text-xs font-bold" onClick={() => wrapSelection("*")}>*B*</Button>
                  <Button type="button" variant="ghost" size="sm" className="h-7 px-1.5 text-xs italic" onClick={() => wrapSelection("_")}>_I_</Button>
                  <Button type="button" variant="ghost" size="sm" className="h-7 px-1.5 text-xs line-through" onClick={() => wrapSelection("~")}>~S~</Button>
                  <div className="w-px h-5 bg-border mx-1" />
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button type="button" variant="ghost" size="icon" className="h-7 w-7"><Smile className="h-3.5 w-3.5" /></Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-64 p-2" align="start">
                      <div className="grid grid-cols-5 gap-1">
                        {EMOJI_LIST.map((e) => (
                          <button key={e} type="button" onClick={() => insertAtCursor(e)} className="h-8 w-8 flex items-center justify-center rounded hover:bg-muted text-lg">{e}</button>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
                <textarea
                  ref={textareaRef}
                  value={form.content}
                  onChange={(e) => setForm(f => ({ ...f, content: e.target.value }))}
                  placeholder="Type your message here... Use {{1}}, {{2}} for variables."
                  className="min-h-[120px] w-full rounded-b-md border border-t-0 border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 overflow-y-auto resize-none"
                  style={{ minHeight: 120 }}
                />
                <p className="text-xs text-muted-foreground">WhatsApp formatting: *bold* _italic_ ~strikethrough~</p>
              </div>

              {/* Variables Section */}
              <div className="space-y-4 border-t border-border pt-4">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Variables</Label>
                  <Popover open={isInsertOpen} onOpenChange={setIsInsertOpen}>
                    <PopoverTrigger asChild>
                      <Button type="button" variant="outline" size="sm" className="gap-1">
                        <Plus className="h-3 w-3" />
                        Insert Variable
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-64 p-2" align="end">
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground px-2 py-1">Click to insert variable</p>
                        {availableSuggestions.map((suggestion) => (
                          <button
                            key={suggestion.variable}
                            type="button"
                            onClick={() => handleInsertVariable(suggestion.variable)}
                            className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-muted transition-colors flex items-center justify-between"
                          >
                            <span>{suggestion.label}</span>
                            <span className="text-xs text-muted-foreground font-mono">{suggestion.variable}</span>
                          </button>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Variables Table */}
                {variables.length > 0 && (
                  <Card>
                    <CardContent className="p-0">
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-[100px]">Variable</TableHead>
                              <TableHead>Description</TableHead>
                              <TableHead>Example Value</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {variables.map((v) => (
                              <TableRow key={v.variable}>
                                <TableCell className="font-mono text-xs text-primary">{v.variable}</TableCell>
                                <TableCell>
                                  <Input
                                    value={v.description}
                                    onChange={(e) => updateVariable(v.variable, "description", e.target.value)}
                                    placeholder="Enter description"
                                    className="h-8 text-sm"
                                  />
                                </TableCell>
                                <TableCell>
                                  <Input
                                    value={v.exampleValue}
                                    onChange={(e) => updateVariable(v.variable, "exampleValue", e.target.value)}
                                    placeholder="Enter example"
                                    className="h-8 text-sm"
                                  />
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Preview with Variables */}
                {variables.length > 0 && form.content && (
                  <div className="space-y-2">
                    <Label className="text-sm font-medium flex items-center gap-2">
                      <Variable className="h-4 w-4" />
                      Preview with Example Values
                    </Label>
                    <div className="bg-muted/50 rounded-lg p-3 border border-border">
                      <p className="text-sm text-foreground whitespace-pre-wrap">{previewTextWithVariables || "Preview will appear here..."}</p>
                    </div>
                  </div>
                )}

                {/* Empty State */}
                {variables.length === 0 && (
                  <div className="text-center py-4 text-muted-foreground border border-dashed border-border rounded-lg">
                    <Variable className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No variables detected</p>
                    <p className="text-xs">Use {"{{1}}"}, {"{{2}}"}, etc. in your message</p>
                  </div>
                )}
              </div>

              {/* Buttons */}
              <div className="space-y-2">
                <Label>Interactive Buttons ({buttons.length}/3)</Label>
                <div className="flex gap-2 flex-wrap">
                  <Button variant="outline" size="sm" onClick={() => addButton("quick_reply")} disabled={buttons.length >= 3}><MessageSquare className="h-3 w-3 mr-1" /> Quick Reply</Button>
                  <Button variant="outline" size="sm" onClick={() => addButton("call")} disabled={buttons.length >= 3}><Phone className="h-3 w-3 mr-1" /> Call</Button>
                  <Button variant="outline" size="sm" onClick={() => addButton("url")} disabled={buttons.length >= 3}><Globe className="h-3 w-3 mr-1" /> URL</Button>
                </div>
                {buttons.map((b, i) => (
                  <Card key={i}>
                    <CardContent className="p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary">{b.type === "quick_reply" ? "Quick Reply" : b.type === "call" ? "Call" : "URL"}</Badge>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeButton(i)}><Trash2 className="h-3 w-3" /></Button>
                      </div>
                      <Input placeholder="Button text" value={b.text} onChange={(e) => updateButton(i, "text", e.target.value)} />
                      {b.type !== "quick_reply" && (
                        <Input placeholder={b.type === "call" ? "Phone number" : "URL"} value={b.value} onChange={(e) => updateButton(i, "value", e.target.value)} />
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Right: WhatsApp Preview */}
            <div>
              <Label className="mb-2 block">Live Preview</Label>
              <div className="bg-[hsl(var(--muted))] rounded-lg p-4 min-h-[400px]">
                <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border">
                  <div className="h-8 w-8 rounded-full bg-success flex items-center justify-center"><MessageSquare className="h-4 w-4 text-success-foreground" /></div>
                  <div><p className="text-sm font-medium text-foreground">RealAI Properties</p><p className="text-xs text-muted-foreground">WhatsApp Business</p></div>
                </div>
                <div className="flex justify-start">
                  <div className="bg-background rounded-lg rounded-tl-none p-3 max-w-[85%] shadow-sm">
                    {hasMedia && (
                      <div className="rounded mb-2 overflow-hidden">
                        {media ? (
                          <>
                            {form.type === "Image" && media.fileType.startsWith("image/") && <img src={media.url} alt="Preview" className="w-full h-36 object-cover rounded" />}
                            {form.type === "Video" && media.fileType.startsWith("video/") && <video src={media.url} className="w-full h-36 object-cover rounded" controls={false} />}
                            {form.type === "Document" && (
                              <div className="bg-muted rounded p-3 flex items-center gap-2">
                                <FileText className="h-6 w-6 text-primary" />
                                <div className="min-w-0"><p className="text-sm font-medium text-foreground truncate">{media.name}</p><p className="text-xs text-muted-foreground">Document</p></div>
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="bg-muted rounded h-32 flex items-center justify-center">
                            {(() => { const I = typeIcons[form.type as TemplateType] || MessageSquare; return <I className="h-8 w-8 text-muted-foreground" />; })()}
                          </div>
                        )}
                      </div>
                    )}
                    <p className="text-sm text-foreground whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: previewTextWithVariables ? formatWhatsAppText(previewTextWithVariables) : "<span class='text-muted-foreground'>Your message preview will appear here...</span>" }} />
                    <p className="text-[10px] text-muted-foreground text-right mt-1">12:00 PM</p>
                    {buttons.length > 0 && (
                      <div className="border-t border-border mt-2 pt-2 space-y-1">
                        {buttons.map((b, i) => (
                          <button key={i} className="w-full text-center py-1.5 text-sm text-primary font-medium border border-border rounded bg-background hover:bg-muted flex items-center justify-center gap-1">
                            {b.type === "call" && <Phone className="h-3 w-3" />}
                            {b.type === "url" && <Globe className="h-3 w-3" />}
                            {b.type === "quick_reply" && <MessageSquare className="h-3 w-3" />}
                            {b.text || `Button ${i + 1}`}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 mt-6 border-t border-border">
            <Button variant="outline" onClick={() => navigate("/whatsapp/templates")}>Cancel</Button>
            <Button onClick={handleSubmit}>Submit Template</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
