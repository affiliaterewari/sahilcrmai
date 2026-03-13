import { useState } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CalendarIcon, CheckCircle2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function BookingPage() {
  const { username } = useParams();
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", date: "", time: "", details: "" });

  const handleSubmit = async () => {
    if (!form.name?.trim() || !form.phone?.trim() || !form.date || !form.time) {
      toast({ title: "Validation Error", description: "Name, phone, date, and time are required.", variant: "destructive" });
      return;
    }
    if (!username) {
      toast({ title: "Error", description: "Invalid booking link.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/api/book/${username}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          date: form.date,
          time: form.time,
          details: form.details || "",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSubmitted(true);
      } else {
        toast({ title: "Error", description: data.message || "Could not submit booking.", variant: "destructive" });
      }
    } catch (e) {
      console.error("Booking submit error:", e);
      toast({ title: "Error", description: "Could not submit booking.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-muted flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-brand-md text-center">
          <CardContent className="p-8 space-y-4">
            <CheckCircle2 className="h-16 w-16 mx-auto text-success" />
            <h2 className="text-xl font-bold text-foreground">Booking Confirmed!</h2>
            <p className="text-muted-foreground">Your site visit request has been submitted. The agent will contact you shortly.</p>
            <div className="bg-muted rounded-lg p-4 text-sm text-left space-y-1">
              <p><span className="text-muted-foreground">Name:</span> <span className="font-medium text-foreground">{form.name}</span></p>
              <p><span className="text-muted-foreground">Date:</span> <span className="font-medium text-foreground">{form.date}</span></p>
              <p><span className="text-muted-foreground">Time:</span> <span className="font-medium text-foreground">{form.time}</span></p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-brand-md">
        <CardHeader className="text-center pb-2">
          <div className="h-12 w-12 rounded-full gradient-primary mx-auto mb-3 flex items-center justify-center">
            <CalendarIcon className="h-6 w-6 text-primary-foreground" />
          </div>
          <CardTitle className="text-xl">Book a Site Visit</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">Schedule a visit with <span className="font-medium text-foreground">{username}</span></p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Your Name <span className="text-destructive">*</span></Label>
            <Input placeholder="Enter your full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Phone Number <span className="text-destructive">*</span></Label>
            <Input placeholder="Enter your phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Preferred Date <span className="text-destructive">*</span></Label>
              <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Preferred Time <span className="text-destructive">*</span></Label>
              <Input placeholder="e.g. 10:00 AM" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Site Visit Details</Label>
            <Textarea rows={3} placeholder="e.g. I want to visit a 3BHK apartment in Andheri under 1.5 Cr." value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} />
          </div>
          <Button className="w-full" onClick={handleSubmit} disabled={saving || !form.name || !form.phone || !form.date || !form.time}>
            {saving ? "Submitting..." : "Book Site Visit"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
