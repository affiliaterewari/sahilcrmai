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
import { Building2, MapPin, Bed, Bath, Ruler, Search, Plus, ImagePlus, X, MoreVertical, Pencil, Trash2, Share2, Eye, Copy, MessageCircle, SlidersHorizontal, CheckCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useInventoryStatus, customColorOptions, customIconOptions } from "@/contexts/InventoryStatusContext";

interface Property {
  id: number;
  title: string;
  price: string;
  area: string;
  beds: number;
  baths: number;
  location: string;
  status: string;
  type: string;
  description?: string;
  images: string[];
}

const TYPES = ["Apartment", "Villa", "Plot", "Penthouse"] as const;

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

type FormState = { title: string; price: string; location: string; beds: string; baths: string; area: string; description: string; type: string };
const emptyForm: FormState = { title: "", price: "", location: "", beds: "", baths: "", area: "", description: "", type: "Apartment" };

export default function Properties() {
  const { statuses, addStatus, deleteStatus, getStatusObj } = useInventoryStatus();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterBeds, setFilterBeds] = useState("all");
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
  const [shareProperty, setShareProperty] = useState<Property | null>(null);
  const [viewProperty, setViewProperty] = useState<Property | null>(null);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/properties`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        credentials: "include",
      });
      if (!res.ok) {
        setProperties([]);
        return;
      }
      const json = await res.json();
      const items = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
      const mapped: Property[] = items.map((raw: any) => ({
        id: raw.id,
        title: raw.title || "",
        price: raw.price != null ? String(raw.price) : "",
        area: raw.area != null ? String(raw.area) : "",
        beds: raw.bedrooms ?? 0,
        baths: raw.bathrooms ?? 0,
        location: raw.location || "",
        status: "available",
        type: "Apartment",
        description: raw.description || "",
        images: [],
      }));
      setProperties(mapped);
    } catch {
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  // Custom status creation
  const [createStatusOpen, setCreateStatusOpen] = useState(false);
  const [newStatusName, setNewStatusName] = useState("");
  const [newStatusColor, setNewStatusColor] = useState(customColorOptions[0].value);
  const [newStatusIcon, setNewStatusIcon] = useState("Tag");

  const filtered = useMemo(() => {
    return properties.filter((p) => {
      const q = searchQuery.toLowerCase();
      if (q && !p.title.toLowerCase().includes(q) && !p.location.toLowerCase().includes(q)) return false;
      if (filterType !== "all" && p.type !== filterType) return false;
      if (filterStatus !== "all" && p.status !== filterStatus) return false;
      if (filterBeds !== "all" && p.beds !== parseInt(filterBeds)) return false;
      return true;
    });
  }, [properties, searchQuery, filterType, filterStatus, filterBeds]);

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
    if (!addForm.title.trim() || !addForm.price.trim() || !addForm.location.trim()) {
      toast({ title: "Validation Error", description: "Title, Price, and Location are required.", variant: "destructive" }); return;
    }
    setAddSaving(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/properties`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({
          title: addForm.title.trim(),
          description: addForm.description || null,
          price: addForm.price || null,
          location: addForm.location.trim(),
          bedrooms: parseInt(addForm.beds) || null,
          bathrooms: parseInt(addForm.baths) || null,
          area: addForm.area || null,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast({
          title: "Save Failed",
          description: err.message || "Could not save property to the server.",
          variant: "destructive",
        });
        return;
      }

      const json = await res.json();
      const created = Array.isArray(json?.data) ? json.data[0] : json?.data || json;
      const newProp: Property = {
        id: created?.id ?? Date.now(),
        title: created?.title || addForm.title,
        price: created?.price != null ? String(created.price) : addForm.price,
        area: created?.area != null ? String(created.area) : addForm.area || "N/A",
        beds: (created?.bedrooms ?? parseInt(addForm.beds)) || 0,
        baths: (created?.bathrooms ?? parseInt(addForm.baths)) || 0,
        location: created?.location || addForm.location,
        status: "available",
        type: addForm.type,
        description: created?.description ?? addForm.description,
        images: addImages,
      };

      setProperties((prev) => [newProp, ...prev]);
      toast({ title: "Property Added", description: `"${newProp.title}" has been added successfully.` });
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

  const openEdit = (p: Property) => {
    setEditId(p.id);
    setEditForm({ title: p.title, price: p.price, location: p.location, beds: String(p.beds), baths: String(p.baths), area: p.area, description: p.description || "", type: p.type });
    setEditImages([...p.images]); setEditOpen(true);
  };

  const handleEdit = async () => {
    if (!editForm.title.trim() || !editForm.price.trim() || !editForm.location.trim()) {
      toast({ title: "Validation Error", description: "Title, Price, and Location are required.", variant: "destructive" }); return;
    }
    setEditSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    setProperties((prev) => prev.map((p) => p.id === editId ? {
      ...p, title: editForm.title, price: editForm.price, location: editForm.location,
      beds: parseInt(editForm.beds) || 0, baths: parseInt(editForm.baths) || 0,
      area: editForm.area || "N/A", description: editForm.description, type: editForm.type, images: editImages,
    } : p));
    setEditSaving(false); setEditOpen(false);
    toast({ title: "Property Updated", description: "Property details have been saved." });
  };

  const handleDelete = () => {
    if (deleteId === null) return;
    const prop = properties.find((p) => p.id === deleteId);
    setProperties((prev) => prev.filter((p) => p.id !== deleteId));
    setDeleteId(null);
    toast({ title: "Property Deleted", description: `"${prop?.title}" has been removed.` });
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
    setCreateStatusOpen(false); setNewStatusName("");
    toast({ title: "Status Created", description: `"${newStatusName}" status added.` });
  };

  const handleCopyLink = (p: Property) => {
    navigator.clipboard.writeText(`https://realai-crm.app/properties/${p.id}`);
    toast({ title: "Link Copied", description: "Property link copied to clipboard." });
  };

  const handleWhatsAppShare = (p: Property) => {
    const text = encodeURIComponent(`Check out this property: ${p.title} - ${p.price} at ${p.location}. https://realai-crm.app/properties/${p.id}`);
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  const clearFilters = () => { setFilterType("all"); setFilterStatus("all"); setFilterBeds("all"); setSearchQuery(""); };
  const hasFilters = filterType !== "all" || filterStatus !== "all" || filterBeds !== "all";

  const renderFormFields = (form: FormState, setForm: React.Dispatch<React.SetStateAction<FormState>>, images: string[], setImages: React.Dispatch<React.SetStateAction<string[]>>, fileRef: React.RefObject<HTMLInputElement>) => (
    <div className="grid gap-4 py-2 max-h-[60vh] overflow-y-auto">
      <div className="space-y-2">
        <Label>Title <span className="text-destructive">*</span></Label>
        <Input placeholder="e.g. Luxury 3BHK Andheri" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Price <span className="text-destructive">*</span></Label>
          <Input placeholder="e.g. ₹1.2 Cr" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
        </div>
        <div className="space-y-2">
          <Label>Type</Label>
          <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label>Location <span className="text-destructive">*</span></Label>
        <Input placeholder="e.g. Andheri West, Mumbai" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} />
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Bedrooms</Label>
          <Input type="number" min="0" placeholder="3" value={form.beds} onChange={(e) => setForm((f) => ({ ...f, beds: e.target.value }))} />
        </div>
        <div className="space-y-2">
          <Label>Bathrooms</Label>
          <Input type="number" min="0" placeholder="2" value={form.baths} onChange={(e) => setForm((f) => ({ ...f, baths: e.target.value }))} />
        </div>
        <div className="space-y-2">
          <Label>Area</Label>
          <Input placeholder="1,450 sq ft" value={form.area} onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))} />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Description</Label>
        <Textarea rows={3} placeholder="Property description..." value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
      </div>
      <div className="space-y-2">
        <Label>Property Images</Label>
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Properties</h1>
          <p className="text-muted-foreground">Manage your property listings.</p>
        </div>
        <Button onClick={() => setAddOpen(true)}><Plus className="h-4 w-4 mr-2" />Add Property</Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative max-w-sm flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by title or location..." className="pl-9" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <SlidersHorizontal className="h-4 w-4" />Filters
              {hasFilters && <Badge variant="default" className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-[10px]">!</Badge>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 space-y-4" align="start">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Property Type</Label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {statuses.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Bedrooms</Label>
              <Select value={filterBeds} onValueChange={setFilterBeds}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any</SelectItem>
                  {[0,1,2,3,4,5].map((b) => <SelectItem key={b} value={String(b)}>{b === 0 ? "None" : `${b} BHK`}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {hasFilters && <Button type="button" variant="ghost" size="sm" className="w-full" onClick={clearFilters}>Clear Filters</Button>}
          </PopoverContent>
        </Popover>
        <span className="text-sm text-muted-foreground">
          {loading ? "Loading..." : `${filtered.length} properties`}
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
                    <DropdownMenuItem onClick={() => setViewProperty(p)}><Eye className="h-4 w-4 mr-2" />View Details</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openEdit(p)}><Pencil className="h-4 w-4 mr-2" />Edit Property</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setShareProperty(p)}><Share2 className="h-4 w-4 mr-2" />Share Property</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleteId(p.id)}><Trash2 className="h-4 w-4 mr-2" />Delete Property</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="h-40 bg-muted rounded-t-lg flex items-center justify-center overflow-hidden">
                {p.images.length > 0 ? <img src={p.images[0]} alt={p.title} className="w-full h-full object-cover" /> : <Building2 className="h-12 w-12 text-muted-foreground/30" />}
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
                          <DropdownMenuItem key={s.value} onClick={() => { setProperties((prev) => prev.map((item) => item.id === p.id ? { ...item, status: s.value } : item)); toast({ title: "Status Updated" }); }}>
                            <SIcon className={`h-4 w-4 mr-2 ${s.color.split(' ')[1] || ''}`} />{s.label}
                            {s.isCustom && (
                              <button className="ml-auto pl-2 text-destructive hover:text-destructive" onClick={(e) => { e.stopPropagation(); deleteStatus(s.value); setProperties((prev) => prev.map((item) => item.status === s.value ? { ...item, status: "available" } : item)); toast({ title: "Status Deleted" }); }}>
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
                  <Badge variant="secondary">{p.type}</Badge>
                </div>
                <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{p.title}</h3>
                <p className="text-lg font-bold text-primary mt-1">{p.price}</p>
                <div className="flex items-center gap-1 text-sm text-muted-foreground mt-2">
                  <MapPin className="h-3.5 w-3.5" />{p.location}
                </div>
                <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                  {p.beds > 0 && <span className="flex items-center gap-1"><Bed className="h-3.5 w-3.5" />{p.beds}</span>}
                  {p.baths > 0 && <span className="flex items-center gap-1"><Bath className="h-3.5 w-3.5" />{p.baths}</span>}
                  <span className="flex items-center gap-1"><Ruler className="h-3.5 w-3.5" />{p.area}</span>
                </div>
                {p.images.length > 1 && (
                  <div className="flex gap-1 mt-3 overflow-x-auto">
                    {p.images.slice(1, 4).map((img, i) => (
                      <img key={i} src={img} alt="" className="h-10 w-14 rounded object-cover border border-border" />
                    ))}
                    {p.images.length > 4 && <span className="h-10 w-14 rounded bg-muted flex items-center justify-center text-xs text-muted-foreground">+{p.images.length - 4}</span>}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Building2 className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No properties found</p>
          <p className="text-sm">Try adjusting your search or filters.</p>
        </div>
      )}

      {/* Add Property Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Add Property</DialogTitle><DialogDescription>Fill in the property details below.</DialogDescription></DialogHeader>
          {renderFormFields(addForm, setAddForm, addImages, setAddImages, addFileRef)}
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={addSaving}>{addSaving ? "Saving..." : "Add Property"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Property Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Edit Property</DialogTitle><DialogDescription>Update the property details.</DialogDescription></DialogHeader>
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
          <AlertDialogHeader><AlertDialogTitle>Delete Property</AlertDialogTitle><AlertDialogDescription>Are you sure? This action cannot be undone.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* View Property Dialog */}
      <Dialog open={viewProperty !== null} onOpenChange={(o) => { if (!o) setViewProperty(null); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>{viewProperty?.title}</DialogTitle><DialogDescription>Full property details</DialogDescription></DialogHeader>
          {viewProperty && (() => {
            const vs = getStatusObj(viewProperty.status);
            const VIcon = vs?.icon || CheckCircle;
            return (
              <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                {viewProperty.images.length > 0 ? <img src={viewProperty.images[0]} alt={viewProperty.title} className="w-full h-48 rounded-lg object-cover" /> : <div className="w-full h-48 rounded-lg bg-muted flex items-center justify-center"><Building2 className="h-12 w-12 text-muted-foreground/30" /></div>}
                <div className="flex gap-2 flex-wrap">
                  <Badge variant="outline" className={vs?.color}><VIcon className="h-3 w-3 mr-1" />{vs?.label || viewProperty.status}</Badge>
                  <Badge variant="secondary">{viewProperty.type}</Badge>
                </div>
                <p className="text-2xl font-bold text-primary">{viewProperty.price}</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground"><MapPin className="h-4 w-4" />{viewProperty.location}</div>
                  <div className="flex items-center gap-2 text-muted-foreground"><Ruler className="h-4 w-4" />{viewProperty.area}</div>
                  {viewProperty.beds > 0 && <div className="flex items-center gap-2 text-muted-foreground"><Bed className="h-4 w-4" />{viewProperty.beds} Bedrooms</div>}
                  {viewProperty.baths > 0 && <div className="flex items-center gap-2 text-muted-foreground"><Bath className="h-4 w-4" />{viewProperty.baths} Bathrooms</div>}
                </div>
                {viewProperty.description && <div><Label className="text-xs text-muted-foreground">Description</Label><p className="text-sm text-foreground mt-1">{viewProperty.description}</p></div>}
              </div>
            );
          })()}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewProperty(null)}>Close</Button>
            <Button onClick={() => { if (viewProperty) { openEdit(viewProperty); setViewProperty(null); } }}><Pencil className="h-4 w-4 mr-2" />Edit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Status Dialog */}
      <Dialog open={createStatusOpen} onOpenChange={setCreateStatusOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Create Custom Status</DialogTitle><DialogDescription>Add a new status for your inventory.</DialogDescription></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Status Name <span className="text-destructive">*</span></Label>
              <Input placeholder="e.g. Under Inspection" value={newStatusName} onChange={(e) => setNewStatusName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Icon</Label>
              <div className="flex gap-2 flex-wrap">
                {customIconOptions.map((opt) => {
                  const Icon = opt.icon;
                  return <Button key={opt.label} type="button" variant={newStatusIcon === opt.label ? "default" : "outline"} size="sm" className="gap-1" onClick={() => setNewStatusIcon(opt.label)}><Icon className="h-3.5 w-3.5" />{opt.label}</Button>;
                })}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Color</Label>
              <div className="flex gap-2 flex-wrap">
                {customColorOptions.map((opt) => <Button key={opt.label} type="button" variant={newStatusColor === opt.value ? "default" : "outline"} size="sm" onClick={() => setNewStatusColor(opt.value)}>{opt.label}</Button>)}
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
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => { deleteStatus(s.value); setProperties((prev) => prev.map((item) => item.status === s.value ? { ...item, status: "available" } : item)); toast({ title: "Status Deleted" }); }}><Trash2 className="h-3.5 w-3.5" /></Button>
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

      {/* Share Property Dialog */}
      <Dialog open={shareProperty !== null} onOpenChange={(o) => { if (!o) setShareProperty(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Share Property</DialogTitle><DialogDescription>Share "{shareProperty?.title}" with others.</DialogDescription></DialogHeader>
          {shareProperty && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 p-3 rounded-lg bg-muted">
                <Input readOnly value={`https://realai-crm.app/properties/${shareProperty.id}`} className="text-xs" />
                <Button size="sm" variant="outline" onClick={() => handleCopyLink(shareProperty)}><Copy className="h-4 w-4" /></Button>
              </div>
              <Button className="w-full gap-2" variant="outline" onClick={() => handleWhatsAppShare(shareProperty)}><MessageCircle className="h-4 w-4" />Share via WhatsApp</Button>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setShareProperty(null)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
