import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, MoreVertical, Eye, Edit, Trash2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface LibraryTemplate {
  id: string;
  name: string;
  category: string;
  language: string;
  content: string;
  status: "Approved" | "Pending";
  createdDate: string;
}

const mockLibraryTemplates: LibraryTemplate[] = [
  { id: "lib1", name: "Lead Follow Up", category: "Utility", language: "English", content: "Hi {{1}}, thank you for your interest in {{2}}. Would you like to schedule a call to discuss further?", status: "Approved", createdDate: "2026-01-15" },
  { id: "lib2", name: "Appointment Reminder", category: "Utility", language: "English", content: "Hi {{1}}, this is a reminder for your appointment scheduled on {{2}} at {{3}}. See you soon!", status: "Approved", createdDate: "2026-01-20" },
  { id: "lib3", name: "Festival Promotion", category: "Marketing", language: "English", content: "🎉 Happy {{1}}! Enjoy exclusive {{2}}% off on all our products. Offer valid till {{3}}!", status: "Approved", createdDate: "2026-02-01" },
  { id: "lib4", name: "Payment Reminder", category: "Utility", language: "English", content: "Hi {{1}}, your payment of ₹{{2}} is due on {{3}}. Please complete the payment to avoid any inconvenience.", status: "Approved", createdDate: "2026-02-10" },
  { id: "lib5", name: "Site Visit Confirmation", category: "Utility", language: "English", content: "Hi {{1}}, your site visit for {{2}} is confirmed on {{3}} at {{4}}. Our team will be ready to assist you!", status: "Pending", createdDate: "2026-02-15" },
];

const categories = ["Utility", "Marketing", "Authentication"];
const languages = ["English", "Hindi", "Marathi", "Tamil", "Telugu", "Bengali"];

export default function AdminTemplates() {
  const [templates, setTemplates] = useState<LibraryTemplate[]>(mockLibraryTemplates);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<LibraryTemplate | null>(null);
  const [viewTemplate, setViewTemplate] = useState<LibraryTemplate | null>(null);
  const [deleteTemplate, setDeleteTemplate] = useState<LibraryTemplate | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    category: "Utility",
    language: "English",
    content: "",
    status: "Approved" as "Approved" | "Pending",
  });

  const resetForm = () => {
    setFormData({
      name: "",
      category: "Utility",
      language: "English",
      content: "",
      status: "Approved",
    });
  };

  const handleAdd = () => {
    if (!formData.name || !formData.content) {
      toast({ title: "Error", description: "Please fill all required fields", variant: "destructive" });
      return;
    }

    const newTemplate: LibraryTemplate = {
      id: `lib${Date.now()}`,
      ...formData,
      createdDate: new Date().toISOString().split("T")[0],
    };

    setTemplates([...templates, newTemplate]);
    toast({ title: "Template added", description: `${newTemplate.name} has been added to the library.` });
    setShowAddModal(false);
    resetForm();
  };

  const handleEdit = () => {
    if (!editingTemplate || !formData.name || !formData.content) {
      toast({ title: "Error", description: "Please fill all required fields", variant: "destructive" });
      return;
    }

    setTemplates(templates.map((t) => 
      t.id === editingTemplate.id ? { ...t, ...formData } : t
    ));
    toast({ title: "Template updated", description: `${formData.name} has been updated.` });
    setEditingTemplate(null);
    resetForm();
  };

  const handleDelete = (template: LibraryTemplate) => {
    setTemplates(templates.filter((t) => t.id !== template.id));
    setDeleteTemplate(null);
    toast({ title: "Template deleted", description: `${template.name} has been removed from the library.` });
  };

  const openEditModal = (template: LibraryTemplate) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      category: template.category,
      language: template.language,
      content: template.content,
      status: template.status,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Template Library Manager</h1>
          <p className="text-muted-foreground">Manage platform-wide template library for all users</p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="h-4 w-4 mr-2" /> Add Template
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-foreground">{templates.length}</div>
            <p className="text-xs text-muted-foreground">Total Templates</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-success">
              {templates.filter((t) => t.status === "Approved").length}
            </div>
            <p className="text-xs text-muted-foreground">Approved</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-warning">
              {templates.filter((t) => t.status === "Pending").length}
            </div>
            <p className="text-xs text-muted-foreground">Pending Review</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-primary">
              {templates.filter((t) => t.category === "Marketing").length}
            </div>
            <p className="text-xs text-muted-foreground">Marketing</p>
          </CardContent>
        </Card>
      </div>

      {/* Templates Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Library Templates</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Template Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Language</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created Date</TableHead>
                <TableHead className="w-12">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {templates.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">{t.name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{t.category}</Badge>
                  </TableCell>
                  <TableCell>{t.language}</TableCell>
                  <TableCell>
                    <Badge className={t.status === "Approved" ? "bg-success/15 text-success" : "bg-warning/15 text-warning"}>
                      {t.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{t.createdDate}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setViewTemplate(t)}>
                          <Eye className="h-4 w-4 mr-2" /> View
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEditModal(t)}>
                          <Edit className="h-4 w-4 mr-2" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setDeleteTemplate(t)} className="text-destructive">
                          <Trash2 className="h-4 w-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Template Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Add Template to Library</DialogTitle>
            <DialogDescription>Create a new template that will be available to all users</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Template Name *</Label>
              <Input
                placeholder="e.g., Lead Follow Up"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Category *</Label>
                <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Language *</Label>
                <Select value={formData.language} onValueChange={(v) => setFormData({ ...formData, language: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((lang) => (
                      <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Template Content *</Label>
              <Textarea
                placeholder="Enter template message content. Use {{1}}, {{2}} for variables."
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={5}
              />
            </div>
            <div>
              <Label>Status *</Label>
              <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v as "Approved" | "Pending" })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Approved">Approved</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAddModal(false); resetForm(); }}>Cancel</Button>
            <Button onClick={handleAdd}>Add Template</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Template Modal */}
      <Dialog open={!!editingTemplate} onOpenChange={() => { setEditingTemplate(null); resetForm(); }}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit Template</DialogTitle>
            <DialogDescription>Update template information</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Template Name *</Label>
              <Input
                placeholder="e.g., Lead Follow Up"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Category *</Label>
                <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Language *</Label>
                <Select value={formData.language} onValueChange={(v) => setFormData({ ...formData, language: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((lang) => (
                      <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Template Content *</Label>
              <Textarea
                placeholder="Enter template message content"
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={5}
              />
            </div>
            <div>
              <Label>Status *</Label>
              <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v as "Approved" | "Pending" })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Approved">Approved</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditingTemplate(null); resetForm(); }}>Cancel</Button>
            <Button onClick={handleEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Template Modal */}
      <Dialog open={!!viewTemplate} onOpenChange={() => setViewTemplate(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Template Preview</DialogTitle>
          </DialogHeader>
          {viewTemplate && (
            <div className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Template Name</p>
                <p className="font-medium">{viewTemplate.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Category</p>
                <Badge variant="secondary">{viewTemplate.category}</Badge>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Language</p>
                <p className="text-sm">{viewTemplate.language}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Content</p>
                <div className="bg-muted p-3 rounded-lg text-sm whitespace-pre-wrap">
                  {viewTemplate.content}
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Status</p>
                <Badge className={viewTemplate.status === "Approved" ? "bg-success/15 text-success" : "bg-warning/15 text-warning"}>
                  {viewTemplate.status}
                </Badge>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTemplate} onOpenChange={() => setDeleteTemplate(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Template</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteTemplate?.name}"? This will remove it from the library for all users. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteTemplate && handleDelete(deleteTemplate)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
