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
import { Car, Search, Plus, ImagePlus, X, MoreVertical, Pencil, Trash2, Share2, Eye, Copy, MessageCircle, SlidersHorizontal, Fuel, Gauge, CheckCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useInventoryStatus, customColorOptions, customIconOptions } from "@/contexts/InventoryStatusContext";

interface CarItem {
  id: number;
  model: string;
  brand: string;
  year: string;
  kmDriven: string;
  price: string;
  fuelType: string;
  transmission: string;
  description: string;
  images: string[];
  status: string;
}

const FUEL_TYPES = ["Petrol", "Diesel", "Electric", "Hybrid", "CNG"] as const;
const TRANSMISSIONS = ["Manual", "Automatic"] as const;

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

type FormState = { model: string; brand: string; year: string; kmDriven: string; price: string; fuelType: string; transmission: string; description: string };
const emptyForm: FormState = { model: "", brand: "", year: "", kmDriven: "", price: "", fuelType: "Petrol", transmission: "Manual", description: "" };

export default function Cars() {
  const { statuses, addStatus, deleteStatus, getStatusObj } = useInventoryStatus();
  const [cars, setCars] = useState<CarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterFuel, setFilterFuel] = useState("all");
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
  const [shareItem, setShareItem] = useState<CarItem | null>(null);
  const [viewItem, setViewItem] = useState<CarItem | null>(null);

  const fetchCars = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/cars`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        credentials: "include",
      });
      if (!res.ok) {
        setCars([]);
        return;
      }
      const json = await res.json();
      const items = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
      const mapped: CarItem[] = items.map((raw: any) => ({
        id: raw.id,
        model: raw.title || "",
        brand: raw.brand || "",
        year: "",
        kmDriven: "",
        price: raw.price != null ? String(raw.price) : "",
        fuelType: FUEL_TYPES[0],
        transmission: TRANSMISSIONS[0],
        description: raw.description || "",
        images: [],
        status: "available",
      }));
      setCars(mapped);
    } catch {
      setCars([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, []);

  // Custom status creation
  const [createStatusOpen, setCreateStatusOpen] = useState(false);
  const [newStatusName, setNewStatusName] = useState("");
  const [newStatusColor, setNewStatusColor] = useState(customColorOptions[0].value);
  const [newStatusIcon, setNewStatusIcon] = useState("Tag");

  const filtered = useMemo(() => {
    return cars.filter((c) => {
      const q = searchQuery.toLowerCase();
      if (q && !c.model.toLowerCase().includes(q) && !c.brand.toLowerCase().includes(q)) return false;
      if (filterStatus !== "all" && c.status !== filterStatus) return false;
      if (filterFuel !== "all" && c.fuelType !== filterFuel) return false;
      return true;
    });
  }, [cars, searchQuery, filterStatus, filterFuel]);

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
    if (!addForm.model.trim() || !addForm.brand.trim() || !addForm.price.trim()) {
      toast({ title: "Validation Error", description: "Model, Brand, and Price are required.", variant: "destructive" }); return;
    }
    setAddSaving(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/cars`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({
          title: `${addForm.brand.trim()} ${addForm.model.trim()}`.trim(),
          description: addForm.description || null,
          price: addForm.price || null,
          location: "",
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast({
          title: "Save Failed",
          description: err.message || "Could not save car to the server.",
          variant: "destructive",
        });
        return;
      }

      const json = await res.json();
      const created = Array.isArray(json?.data) ? json.data[0] : json?.data || json;
      const newCar: CarItem = {
        id: created?.id ?? Date.now(),
        model: addForm.model,
        brand: addForm.brand,
        year: addForm.year,
        kmDriven: addForm.kmDriven,
        price: created?.price != null ? String(created.price) : addForm.price,
        fuelType: addForm.fuelType,
        transmission: addForm.transmission,
        description: created?.description ?? addForm.description,
        images: addImages,
        status: "available",
      };

      setCars((prev) => [newCar, ...prev]);
      toast({ title: "Car Added", description: `"${newCar.brand} ${newCar.model}" has been added.` });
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

  const openEdit = (c: CarItem) => {
    setEditId(c.id);
    setEditForm({ model: c.model, brand: c.brand, year: c.year, kmDriven: c.kmDriven, price: c.price, fuelType: c.fuelType, transmission: c.transmission, description: c.description });
    setEditImages([...c.images]); setEditOpen(true);
  };

  const handleEdit = async () => {
    if (!editForm.model.trim() || !editForm.brand.trim()) {
      toast({ title: "Validation Error", description: "Model and Brand are required.", variant: "destructive" }); return;
    }
    setEditSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    setCars((prev) => prev.map((c) => c.id === editId ? { ...c, ...editForm, images: editImages } : c));
    setEditSaving(false); setEditOpen(false);
    toast({ title: "Car Updated", description: "Car details saved." });
  };

  const handleDelete = () => {
    if (deleteId === null) return;
    const car = cars.find((c) => c.id === deleteId);
    setCars((prev) => prev.filter((c) => c.id !== deleteId));
    setDeleteId(null);
    toast({ title: "Car Deleted", description: `"${car?.brand} ${car?.model}" removed.` });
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

  const renderFormFields = (form: FormState, setForm: React.Dispatch<React.SetStateAction<FormState>>, images: string[], setImages: React.Dispatch<React.SetStateAction<string[]>>, fileRef: React.RefObject<HTMLInputElement>) => (
    <div className="grid gap-4 py-2 max-h-[60vh] overflow-y-auto">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Car Model <span className="text-destructive">*</span></Label>
          <Input placeholder="e.g. Swift Dzire" value={form.model} onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))} />
        </div>
        <div className="space-y-2">
          <Label>Brand Name <span className="text-destructive">*</span></Label>
          <Input placeholder="e.g. Maruti Suzuki" value={form.brand} onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Registration Year</Label>
          <Input placeholder="e.g. 2023" value={form.year} onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))} />
        </div>
        <div className="space-y-2">
          <Label>KM Driven</Label>
          <Input placeholder="e.g. 15,000" value={form.kmDriven} onChange={(e) => setForm((f) => ({ ...f, kmDriven: e.target.value }))} />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Price <span className="text-destructive">*</span></Label>
        <Input placeholder="e.g. ₹8.5 L" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Fuel Type</Label>
          <Select value={form.fuelType} onValueChange={(v) => setForm((f) => ({ ...f, fuelType: v }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{FUEL_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Transmission</Label>
          <Select value={form.transmission} onValueChange={(v) => setForm((f) => ({ ...f, transmission: v }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{TRANSMISSIONS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label>Description</Label>
        <Textarea rows={3} placeholder="Car description..." value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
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
          <h1 className="text-2xl font-bold text-foreground">Cars</h1>
          <p className="text-muted-foreground">Manage your car inventory.</p>
        </div>
        <Button onClick={() => setAddOpen(true)}><Plus className="h-4 w-4 mr-2" />Add Car</Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative max-w-sm flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by model or brand..." className="pl-9" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <SlidersHorizontal className="h-4 w-4" />Filters
              {(filterStatus !== "all" || filterFuel !== "all") && <Badge variant="default" className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-[10px]">!</Badge>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 space-y-4" align="start">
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
              <Label className="text-xs font-medium text-muted-foreground">Fuel Type</Label>
              <Select value={filterFuel} onValueChange={setFilterFuel}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Fuel Types</SelectItem>
                  {FUEL_TYPES.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {(filterStatus !== "all" || filterFuel !== "all") && <Button variant="ghost" size="sm" className="w-full" onClick={() => { setFilterStatus("all"); setFilterFuel("all"); }}>Clear Filters</Button>}
          </PopoverContent>
        </Popover>
        <span className="text-sm text-muted-foreground">
          {loading ? "Loading..." : `${filtered.length} cars`}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((c) => {
          const statusObj = getStatusObj(c.status);
          const StatusIcon = statusObj?.icon || CheckCircle;
          return (
            <Card key={c.id} className="shadow-brand-sm hover:shadow-brand-md transition-shadow group relative">
              <div className="absolute top-2 right-2 z-10">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 bg-background/80 backdrop-blur-sm shadow-sm"><MoreVertical className="h-4 w-4" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setViewItem(c)}><Eye className="h-4 w-4 mr-2" />View Car</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openEdit(c)}><Pencil className="h-4 w-4 mr-2" />Edit Car</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setShareItem(c)}><Share2 className="h-4 w-4 mr-2" />Share Car</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleteId(c.id)}><Trash2 className="h-4 w-4 mr-2" />Delete Car</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="h-40 bg-muted rounded-t-lg flex items-center justify-center overflow-hidden">
                {c.images.length > 0 ? <img src={c.images[0]} alt={c.model} className="w-full h-full object-cover" /> : <Car className="h-12 w-12 text-muted-foreground/30" />}
              </div>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold cursor-pointer hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1">
                        <span className={`inline-flex items-center gap-1 ${statusObj?.color || "text-muted-foreground"}`}>
                          <StatusIcon className="h-3 w-3" />{statusObj?.label || c.status}
                        </span>
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      {statuses.map((s) => {
                        const SIcon = s.icon;
                        return (
                          <DropdownMenuItem key={s.value} onClick={() => { setCars((prev) => prev.map((item) => item.id === c.id ? { ...item, status: s.value } : item)); toast({ title: "Status Updated" }); }}>
                            <SIcon className={`h-4 w-4 mr-2 ${s.color.split(' ')[1] || ''}`} />{s.label}
                            {s.isCustom && (
                              <button className="ml-auto pl-2 text-destructive hover:text-destructive" onClick={(e) => { e.stopPropagation(); deleteStatus(s.value); setCars((prev) => prev.map((item) => item.status === s.value ? { ...item, status: "available" } : item)); toast({ title: "Status Deleted" }); }}>
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                            {c.status === s.value && <CheckCircle className="h-3.5 w-3.5 ml-auto text-primary" />}
                          </DropdownMenuItem>
                        );
                      })}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setCreateStatusOpen(true)}>
                        <Plus className="h-4 w-4 mr-2 text-primary" /><span className="text-primary">Create New Status</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <span className="text-xs text-muted-foreground">{c.year}</span>
                </div>
                <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{c.brand} {c.model}</h3>
                <p className="text-lg font-bold text-primary mt-1">{c.price}</p>
                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Gauge className="h-3.5 w-3.5" />{c.kmDriven} km</span>
                  <span className="flex items-center gap-1"><Fuel className="h-3.5 w-3.5" />{c.fuelType}</span>
                  <span>{c.transmission}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Car className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No cars found</p>
          <p className="text-sm">Try adjusting your search or filters.</p>
        </div>
      )}

      {/* Add Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Add Car</DialogTitle><DialogDescription>Fill in the car details.</DialogDescription></DialogHeader>
          {renderFormFields(addForm, setAddForm, addImages, setAddImages, addFileRef)}
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={addSaving}>{addSaving ? "Saving..." : "Add Car"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Edit Car</DialogTitle><DialogDescription>Update the car details.</DialogDescription></DialogHeader>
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
          <AlertDialogHeader><AlertDialogTitle>Delete Car</AlertDialogTitle><AlertDialogDescription>Are you sure? This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* View Dialog */}
      <Dialog open={viewItem !== null} onOpenChange={(o) => { if (!o) setViewItem(null); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>{viewItem?.brand} {viewItem?.model}</DialogTitle><DialogDescription>Full car details</DialogDescription></DialogHeader>
          {viewItem && (() => {
            const vs = getStatusObj(viewItem.status);
            const VIcon = vs?.icon || CheckCircle;
            return (
              <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                {viewItem.images.length > 0 ? <img src={viewItem.images[0]} alt={viewItem.model} className="w-full h-48 rounded-lg object-cover" /> : <div className="w-full h-48 rounded-lg bg-muted flex items-center justify-center"><Car className="h-12 w-12 text-muted-foreground/30" /></div>}
                <Badge variant="outline" className={vs?.color}><VIcon className="h-3 w-3 mr-1" />{vs?.label || viewItem.status}</Badge>
                <p className="text-2xl font-bold text-primary">{viewItem.price}</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="text-muted-foreground">Year: <span className="font-medium text-foreground">{viewItem.year}</span></div>
                  <div className="text-muted-foreground">KM: <span className="font-medium text-foreground">{viewItem.kmDriven}</span></div>
                  <div className="text-muted-foreground">Fuel: <span className="font-medium text-foreground">{viewItem.fuelType}</span></div>
                  <div className="text-muted-foreground">Trans: <span className="font-medium text-foreground">{viewItem.transmission}</span></div>
                </div>
                {viewItem.description && <p className="text-sm text-foreground">{viewItem.description}</p>}
              </div>
            );
          })()}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewItem(null)}>Close</Button>
            <Button onClick={() => { if (viewItem) { openEdit(viewItem); setViewItem(null); } }}><Pencil className="h-4 w-4 mr-2" />Edit</Button>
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
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => { deleteStatus(s.value); setCars((prev) => prev.map((item) => item.status === s.value ? { ...item, status: "available" } : item)); toast({ title: "Status Deleted" }); }}><Trash2 className="h-3.5 w-3.5" /></Button>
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
          <DialogHeader><DialogTitle>Share Car</DialogTitle><DialogDescription>Share "{shareItem?.brand} {shareItem?.model}" with others.</DialogDescription></DialogHeader>
          {shareItem && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 p-3 rounded-lg bg-muted">
                <Input readOnly value={`https://realai-crm.app/cars/${shareItem.id}`} className="text-xs" />
                <Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(`https://realai-crm.app/cars/${shareItem.id}`); toast({ title: "Link Copied" }); }}><Copy className="h-4 w-4" /></Button>
              </div>
              <Button className="w-full gap-2" variant="outline" onClick={() => { const text = encodeURIComponent(`Check out: ${shareItem.brand} ${shareItem.model} - ${shareItem.price}`); window.open(`https://wa.me/?text=${text}`, "_blank"); }}>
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
