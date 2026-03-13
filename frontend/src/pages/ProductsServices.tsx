import { useState, useRef, useMemo, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import {
  Package, Search, Plus, ImagePlus, X, MoreVertical, Pencil, Trash2, Share2, Eye, Copy, MessageCircle, SlidersHorizontal,
  CheckCircle
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useInventoryStatus, customColorOptions, customIconOptions } from "@/contexts/InventoryStatusContext";

interface ProductService {
  id: number;
  name: string;
  description: string;
  price: string;
  category: string;
  images: string[];
  status: string;
  notes?: string;
  assignedLead?: string;
}

const CATEGORIES = ["General", "Health", "Education", "Food", "Fitness", "Beauty", "Technology", "Other"] as const;

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

type FormState = { name: string; description: string; price: string; category: string };
const emptyForm: FormState = { name: "", description: "", price: "", category: "General" };

export default function ProductsServices() {
  const { statuses, addStatus, deleteStatus, getStatusObj } = useInventoryStatus();
  const [items, setItems] = useState<ProductService[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState<FormState>(emptyForm);
  const [addImages, setAddImages] = useState<string[]>([]);
  const addFileRef = useRef<HTMLInputElement>(null);
  const [addSaving, setAddSaving] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<FormState>(emptyForm);
  const [editImages, setEditImages] = useState<string[]>([]);
  const editFileRef = useRef<HTMLInputElement>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [shareItem, setShareItem] = useState<ProductService | null>(null);
  const [detailItem, setDetailItem] = useState<ProductService | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/services`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        credentials: "include",
      });
      if (!res.ok) {
        setItems([]);
        return;
      }
      const json = await res.json();
      const items = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
      const mapped: ProductService[] = items.map((raw: any) => ({
        id: raw.id,
        name: raw.name || "",
        description: raw.description || "",
        price: raw.price != null ? String(raw.price) : "",
        category: raw.category || "General",
        images: [],
        status: "available",
        notes: "",
        assignedLead: undefined,
      }));
      setItems(mapped);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  // Custom status creation
  const [createStatusOpen, setCreateStatusOpen] = useState(false);
  const [newStatusName, setNewStatusName] = useState("");
  const [newStatusColor, setNewStatusColor] = useState(customColorOptions[0].value);
  const [newStatusIcon, setNewStatusIcon] = useState("Tag");

  const filtered = useMemo(() => {
    return items.filter((p) => {
      const q = searchQuery.toLowerCase();
      if (q && !p.name.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q)) return false;
      if (filterStatus !== "all" && p.status !== filterStatus) return false;
      if (filterCategory !== "all" && p.category !== filterCategory) return false;
      return true;
    });
  }, [items, searchQuery, filterStatus, filterCategory]);

  const handleImageUpload = (files: FileList | null, setter: React.Dispatch<React.SetStateAction<string[]>>, ref: React.RefObject<HTMLInputElement>) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => { if (ev.target?.result) setter((prev) => [...prev, ev.target!.result as string]); };
      reader.readAsDataURL(file);
    });
    if (ref.current) ref.current.value = "";
  };

  const handleAdd = async () => {
    if (!addForm.name.trim() || !addForm.price.trim()) {
      toast({ title: "Validation Error", description: "Name and Price are required.", variant: "destructive" }); return;
    }
    setAddSaving(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/services`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({
          name: addForm.name.trim(),
          description: addForm.description || null,
          price: addForm.price || null,
          category: addForm.category || null,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast({
          title: "Save Failed",
          description: err.message || "Could not save item to the server.",
          variant: "destructive",
        });
        return;
      }

      const json = await res.json();
      const created = json && (json.id || json.name || json.price !== undefined) ? json : json?.data;
      const newItem: ProductService = {
        id: created?.id ?? Date.now(),
        name: created?.name || addForm.name,
        description: created?.description ?? addForm.description,
        price: created?.price != null ? String(created.price) : addForm.price,
        category: created?.category || addForm.category,
        images: addImages,
        status: "available",
        notes: "",
        assignedLead: undefined,
      };

      setItems((prev) => [newItem, ...prev]);
      toast({ title: "Item Added", description: `"${newItem.name}" has been added.` });
      setAddOpen(false);
      setAddForm(emptyForm);
      setAddImages([]);
    } catch {
      toast({
        title: "Network Error",
        description: "Unable to reach the server. Please try again.",
        variant: "destructive",
      });
    } finally {
      setAddSaving(false);
    }
  };

  const openEdit = (p: ProductService) => {
    setEditId(p.id);
    setEditForm({ name: p.name, description: p.description, price: p.price, category: p.category });
    setEditImages([...p.images]); setEditOpen(true);
  };

  const handleEdit = async () => {
    if (!editForm.name.trim()) {
      toast({ title: "Validation Error", description: "Name is required.", variant: "destructive" }); return;
    }
    setEditSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    setItems((prev) => prev.map((p) => p.id === editId ? { ...p, ...editForm, images: editImages } : p));
    setEditSaving(false); setEditOpen(false);
    toast({ title: "Item Updated", description: "Details saved." });
  };

  const handleDelete = () => {
    if (deleteId === null) return;
    const item = items.find((p) => p.id === deleteId);
    setItems((prev) => prev.filter((p) => p.id !== deleteId));
    setDeleteId(null);
    if (detailItem?.id === deleteId) setDetailItem(null);
    toast({ title: "Item Deleted", description: `"${item?.name}" removed.` });
  };

  const handleCreateStatus = () => {
    if (!newStatusName.trim()) {
      toast({ title: "Validation Error", description: "Status name is required.", variant: "destructive" }); return;
    }
    const value = newStatusName.toLowerCase().replace(/\s+/g, "_");
    if (statuses.find((s) => s.value === value)) {
      toast({ title: "Duplicate", description: "Status already exists.", variant: "destructive" }); return;
    }
    const iconObj = customIconOptions.find((i) => i.label === newStatusIcon) || customIconOptions[0];
    addStatus({ value, label: newStatusName, icon: iconObj.icon, color: newStatusColor, isCustom: true });
    setCreateStatusOpen(false);
    setNewStatusName("");
    toast({ title: "Status Created", description: `"${newStatusName}" status added.` });
  };

  const renderFormFields = (form: FormState, setForm: React.Dispatch<React.SetStateAction<FormState>>, images: string[], setImages: React.Dispatch<React.SetStateAction<string[]>>, fileRef: React.RefObject<HTMLInputElement>) => (
    <div className="grid gap-4 py-2 max-h-[60vh] overflow-y-auto">
      <div className="space-y-2">
        <Label>Product / Service Name <span className="text-destructive">*</span></Label>
        <Input placeholder="e.g. Premium Consultation" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
      </div>
      <div className="space-y-2">
        <Label>Description</Label>
        <Textarea rows={3} placeholder="Describe your product or service..." value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Price <span className="text-destructive">*</span></Label>
          <Input placeholder="e.g. ₹2,000" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
        </div>
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label>Photos</Label>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleImageUpload(e.target.files, setImages, fileRef)} />
        <Button type="button" variant="outline" className="w-full" onClick={() => fileRef.current?.click()}>
          <ImagePlus className="h-4 w-4 mr-2" />Upload Photos
        </Button>
        {images.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {images.map((src, i) => (
              <div key={i} className="relative group/img">
                <img src={src} alt="" className="h-20 w-28 rounded-md object-cover border border-border" />
                <button type="button" onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                  className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity">
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Products / Services</h1>
          <p className="text-muted-foreground">Manage your offerings.</p>
        </div>
        <Button onClick={() => setAddOpen(true)}><Plus className="h-4 w-4 mr-2" />Add Product / Service</Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative max-w-sm flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search..." className="pl-9" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <SlidersHorizontal className="h-4 w-4" />Filters
              {(filterStatus !== "all" || filterCategory !== "all") && <Badge variant="default" className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-[10px]">!</Badge>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 space-y-4" align="start">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {statuses.map((s) => {
                    const Icon = s.icon;
                    return <SelectItem key={s.value} value={s.value}><span className="flex items-center gap-1.5"><Icon className="h-3.5 w-3.5" />{s.label}</span></SelectItem>;
                  })}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Category</Label>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {(filterStatus !== "all" || filterCategory !== "all") && <Button variant="ghost" size="sm" className="w-full" onClick={() => { setFilterStatus("all"); setFilterCategory("all"); }}>Clear Filters</Button>}
          </PopoverContent>
        </Popover>
        <span className="text-sm text-muted-foreground">
          {loading ? "Loading..." : `${filtered.length} items`}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((p) => {
          const statusObj = getStatusObj(p.status);
          const StatusIcon = statusObj?.icon || CheckCircle;
          return (
             <Card key={p.id} className="shadow-brand-sm hover:shadow-brand-md transition-shadow group relative">
              <div className="absolute top-2 right-2 z-10">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 bg-background/80 backdrop-blur-sm shadow-sm"><MoreVertical className="h-4 w-4" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setDetailItem(p)}><Eye className="h-4 w-4 mr-2" />View</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openEdit(p)}><Pencil className="h-4 w-4 mr-2" />Edit</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setShareItem(p)}><Share2 className="h-4 w-4 mr-2" />Share</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleteId(p.id)}><Trash2 className="h-4 w-4 mr-2" />Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="h-40 bg-muted rounded-t-lg flex items-center justify-center overflow-hidden">
                {p.images.length > 0 ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" /> : <Package className="h-12 w-12 text-muted-foreground/30" />}
              </div>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold cursor-pointer hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1">
                        <span className={`inline-flex items-center gap-1 ${statusObj?.color || "text-muted-foreground"}`}>
                          <StatusIcon className="h-3 w-3" />{statusObj?.label || p.status}
                        </span>
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      {statuses.map((s) => {
                        const SIcon = s.icon;
                        return (
                          <DropdownMenuItem key={s.value} onClick={() => setItems((prev) => prev.map((item) => item.id === p.id ? { ...item, status: s.value } : item))}>
                            <SIcon className={`h-4 w-4 mr-2 ${s.color.split(' ')[1] || ''}`} />{s.label}
                            {s.isCustom && (
                              <button className="ml-auto pl-2 text-destructive hover:text-destructive" onClick={(e) => { e.stopPropagation(); deleteStatus(s.value); setItems((prev) => prev.map((item) => item.status === s.value ? { ...item, status: "available" } : item)); toast({ title: "Status Deleted" }); }}>
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                            {p.status === s.value && <CheckCircle className="h-3.5 w-3.5 ml-auto text-primary" />}
                          </DropdownMenuItem>
                        );
                      })}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setCreateStatusOpen(true)}>
                        <Plus className="h-4 w-4 mr-2 text-primary" /><span className="text-primary">Create New Status</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <Badge variant="secondary">{p.category}</Badge>
                </div>
                <h3 className="font-semibold text-foreground">{p.name}</h3>
                <p className="text-lg font-bold text-primary mt-1">{p.price}</p>
                {p.description && <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{p.description}</p>}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No items found</p>
          <p className="text-sm">Try adjusting your search or filters.</p>
        </div>
      )}

      {/* Add Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Add Product / Service</DialogTitle><DialogDescription>Fill in the details.</DialogDescription></DialogHeader>
          {renderFormFields(addForm, setAddForm, addImages, setAddImages, addFileRef)}
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={addSaving}>{addSaving ? "Saving..." : "Add Item"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Edit Product / Service</DialogTitle><DialogDescription>Update the details.</DialogDescription></DialogHeader>
          {renderFormFields(editForm, setEditForm, editImages, setEditImages, editFileRef)}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={handleEdit} disabled={editSaving}>{editSaving ? "Saving..." : "Save Changes"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteId !== null} onOpenChange={(o) => { if (!o) setDeleteId(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete Item</AlertDialogTitle><AlertDialogDescription>Are you sure? This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Detail Side Panel */}
      <Sheet open={detailItem !== null} onOpenChange={(o) => { if (!o) setDetailItem(null); }}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{detailItem?.name}</SheetTitle>
          </SheetHeader>
          {detailItem && (() => {
            const statusObj2 = getStatusObj(detailItem.status);
            const StatusIcon2 = statusObj2?.icon || CheckCircle;
            return (
              <div className="space-y-6 mt-4">
                {detailItem.images.length > 0 ? (
                  <div className="space-y-2">
                    <img src={detailItem.images[0]} alt={detailItem.name} className="w-full h-48 rounded-lg object-cover" />
                    {detailItem.images.length > 1 && (
                      <div className="flex gap-2 overflow-x-auto">
                        {detailItem.images.slice(1).map((src, i) => (
                          <img key={i} src={src} alt="" className="h-16 w-24 rounded-md object-cover border border-border shrink-0" />
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="w-full h-48 rounded-lg bg-muted flex items-center justify-center">
                    <Package className="h-12 w-12 text-muted-foreground/30" />
                  </div>
                )}
                <div className="flex gap-2 flex-wrap">
                  <Badge variant="outline" className={`gap-1 ${statusObj2?.color || ""}`}>
                    <StatusIcon2 className="h-3 w-3" />{statusObj2?.label || detailItem.status}
                  </Badge>
                  <Badge variant="secondary">{detailItem.category}</Badge>
                </div>
                <p className="text-2xl font-bold text-primary">{detailItem.price}</p>
                <Separator />
                <div>
                  <Label className="text-xs text-muted-foreground">Description</Label>
                  <p className="text-sm text-foreground mt-1">{detailItem.description || "No description provided."}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <Select
                    value={detailItem.status}
                    onValueChange={(v) => {
                      setItems((prev) => prev.map((p) => p.id === detailItem.id ? { ...p, status: v } : p));
                      setDetailItem({ ...detailItem, status: v });
                      toast({ title: "Status Updated" });
                    }}
                  >
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {statuses.map((s) => {
                        const Icon = s.icon;
                        return (
                          <SelectItem key={s.value} value={s.value}>
                            <span className="flex items-center gap-1.5"><Icon className="h-3.5 w-3.5" />{s.label}</span>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Assigned Lead</Label>
                  <p className="text-sm text-foreground mt-1">{detailItem.assignedLead || "No lead assigned."}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Notes</Label>
                  <p className="text-sm text-foreground mt-1">{detailItem.notes || "No notes."}</p>
                </div>
                <Separator />
                <div className="flex gap-2">
                  <Button className="flex-1" onClick={() => { openEdit(detailItem); setDetailItem(null); }}>
                    <Pencil className="h-4 w-4 mr-2" />Edit
                  </Button>
                  <Button variant="outline" onClick={() => setDetailItem(null)}>Close</Button>
                </div>
              </div>
            );
          })()}
        </SheetContent>
      </Sheet>

      {/* Create Status Dialog */}
      <Dialog open={createStatusOpen} onOpenChange={setCreateStatusOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Custom Status</DialogTitle>
            <DialogDescription>Add a new status for your inventory.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Status Name <span className="text-destructive">*</span></Label>
              <Input placeholder="e.g. Under Review" value={newStatusName} onChange={(e) => setNewStatusName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Icon</Label>
              <div className="flex gap-2 flex-wrap">
                {customIconOptions.map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <Button
                      key={opt.label}
                      type="button"
                      variant={newStatusIcon === opt.label ? "default" : "outline"}
                      size="sm"
                      className="gap-1"
                      onClick={() => setNewStatusIcon(opt.label)}
                    >
                      <Icon className="h-3.5 w-3.5" />{opt.label}
                    </Button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Color</Label>
              <div className="flex gap-2 flex-wrap">
                {customColorOptions.map((opt) => (
                  <Button
                    key={opt.label}
                    type="button"
                    variant={newStatusColor === opt.value ? "default" : "outline"}
                    size="sm"
                    onClick={() => setNewStatusColor(opt.value)}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
            </div>
            {statuses.some((s) => s.isCustom) && (
              <div className="space-y-2 border-t pt-3">
                <Label className="text-xs text-muted-foreground">Custom Statuses</Label>
                {statuses.filter((s) => s.isCustom).map((s) => {
                  const Icon = s.icon;
                  return (
                    <div key={s.value} className="flex items-center justify-between py-1">
                      <Badge variant="outline" className={`gap-1 ${s.color}`}><Icon className="h-3 w-3" />{s.label}</Badge>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => { deleteStatus(s.value); setItems((prev) => prev.map((item) => item.status === s.value ? { ...item, status: "available" } : item)); toast({ title: "Status Deleted" }); }}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateStatusOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateStatus}>Create Status</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={shareItem !== null} onOpenChange={(o) => { if (!o) setShareItem(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Share</DialogTitle><DialogDescription>Share "{shareItem?.name}" with others.</DialogDescription></DialogHeader>
          {shareItem && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 p-3 rounded-lg bg-muted">
                <Input readOnly value={`https://realai-crm.app/items/${shareItem.id}`} className="text-xs" />
                <Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(`https://realai-crm.app/items/${shareItem.id}`); toast({ title: "Link Copied" }); }}><Copy className="h-4 w-4" /></Button>
              </div>
              <Button className="w-full gap-2" variant="outline" onClick={() => { const text = encodeURIComponent(`Check out: ${shareItem.name} - ${shareItem.price}`); window.open(`https://wa.me/?text=${text}`, "_blank"); }}>
                <MessageCircle className="h-4 w-4" />Share via WhatsApp
              </Button>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setShareItem(null)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
