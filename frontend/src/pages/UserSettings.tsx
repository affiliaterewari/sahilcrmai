import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Copy, Link2, Upload, Eye, EyeOff, Lock } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useCalendar } from "@/contexts/CalendarContext";
import { useAuth } from "@/contexts/AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const authHeaders = () => ({
  "Content-Type": "application/json",
  ...(localStorage.getItem("token") ? { Authorization: `Bearer ${localStorage.getItem("token")}` } : {}),
});

export default function UserSettings() {
  const { bookingUsername, setBookingUsername } = useCalendar();
  const { user, updateProfile, refreshProfile } = useAuth();
  const [usernameInput, setUsernameInput] = useState(bookingUsername || user?.bookingUsername || "");
  const bookingLink = `localhost:8080/book/${bookingUsername || user?.bookingUsername || "username"}`;
  const showBookingLink = user?.businessType !== "travel_agency";

  // Profile fields
  const [nameInput, setNameInput] = useState(user?.name || "");
  const [emailInput, setEmailInput] = useState(user?.email || "");
  const [companyInput, setCompanyInput] = useState(user?.businessName || "");

  // Logo upload
  const [logoPreview, setLogoPreview] = useState<string | null>(user?.avatar || null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Change password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [savingUsername, setSavingUsername] = useState(false);

  useEffect(() => {
    if (user) {
      setNameInput(user.name || "");
      setEmailInput(user.email || "");
      setCompanyInput(user.businessName || "");
      setLogoPreview(user.avatar || null);
      setUsernameInput(user.bookingUsername || bookingUsername || "");
    }
  }, [user?.id, user?.name, user?.email, user?.businessName, user?.avatar, user?.bookingUsername, bookingUsername]);

  const handleSaveUsername = async () => {
    const cleaned = usernameInput.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
    if (!cleaned) {
      toast({ title: "Invalid username", description: "Please enter a valid booking username.", variant: "destructive" });
      return;
    }
    setSavingUsername(true);
    try {
      const res = await fetch(`${API_URL}/api/users/booking-username`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ booking_username: cleaned }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setBookingUsername(cleaned);
        setUsernameInput(cleaned);
        await refreshProfile();
        toast({ title: "Booking Username Updated", description: `Your booking link is now localhost:8080/book/${cleaned}` });
      } else {
        toast({ title: "Error", description: data.message || "Could not update username.", variant: "destructive" });
      }
    } catch (e) {
      console.error("Save username error:", e);
      toast({ title: "Error", description: "Could not update username.", variant: "destructive" });
    } finally {
      setSavingUsername(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setLogoPreview(reader.result as string);
      toast({ title: "Logo Uploaded", description: "Company logo has been updated." });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast({ title: "Missing fields", description: "Please fill all password fields.", variant: "destructive" });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: "Passwords don't match", description: "New password and confirm password must match.", variant: "destructive" });
      return;
    }
    if (newPassword.length < 6) {
      toast({ title: "Password too short", description: "Password must be at least 6 characters.", variant: "destructive" });
      return;
    }
    setSavingPassword(true);
    try {
      const res = await fetch(`${API_URL}/api/users/password`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        toast({ title: "Password Updated", description: "Your password has been changed successfully." });
      } else {
        toast({ title: "Error", description: data.message || "Could not update password.", variant: "destructive" });
      }
    } catch (e) {
      console.error("Change password error:", e);
      toast({ title: "Error", description: "Could not update password.", variant: "destructive" });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!nameInput.trim()) {
      toast({ title: "Validation Error", description: "Name is required.", variant: "destructive" });
      return;
    }
    if (!emailInput.trim()) {
      toast({ title: "Validation Error", description: "Email is required.", variant: "destructive" });
      return;
    }
    setSavingProfile(true);
    try {
      const ok = await updateProfile({ name: nameInput.trim(), email: emailInput.trim(), businessName: companyInput.trim(), avatar: logoPreview || undefined });
      if (ok) {
        toast({ title: "Profile Updated", description: "Your profile changes have been saved." });
      } else {
        toast({ title: "Error", description: "Could not update profile.", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Could not update profile.", variant: "destructive" });
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your account settings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile */}
        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base">Profile</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Profile Photo</Label>
              <div className="flex items-center gap-4">
                {logoPreview ? (
                  <img src={logoPreview} alt="Profile" className="h-14 w-14 rounded-full object-cover border border-border" />
                ) : (
                  <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center text-primary text-lg font-medium border border-border">
                    {nameInput.charAt(0)}
                  </div>
                )}
                <div>
                  <input ref={logoInputRef} type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                  <Button variant="outline" size="sm" onClick={() => logoInputRef.current?.click()}>
                    <Upload className="h-4 w-4 mr-1" />Upload Photo
                  </Button>
                  <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 2MB</p>
                </div>
              </div>
            </div>
            <div className="space-y-2"><Label>Name <span className="text-destructive">*</span></Label><Input value={nameInput} onChange={(e) => setNameInput(e.target.value)} placeholder="Your name" /></div>
            <div className="space-y-2"><Label>Email <span className="text-destructive">*</span></Label><Input value={emailInput} onChange={(e) => setEmailInput(e.target.value)} placeholder="your@email.com" type="email" /></div>
            <div className="space-y-2"><Label>Company</Label><Input value={companyInput} onChange={(e) => setCompanyInput(e.target.value)} placeholder="Company name" /></div>
            <Button onClick={handleSaveProfile} disabled={savingProfile}>{savingProfile ? "Saving..." : "Save Changes"}</Button>
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base">Preferences</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: "Email notifications", checked: true },
              { label: "WhatsApp notifications", checked: true },
              { label: "Weekly analytics report", checked: false },
              { label: "Auto-assign leads", checked: true },
            ].map((p) => (
              <div key={p.label} className="flex items-center justify-between">
                <span className="text-sm text-foreground">{p.label}</span>
                <Switch defaultChecked={p.checked} />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Change Password */}
        <Card className="shadow-brand-sm">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Lock className="h-4 w-4" />Change Password</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Current Password</Label>
              <div className="relative">
                <Input
                  type={showCurrent ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => setShowCurrent(!showCurrent)}>
                  {showCurrent ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>New Password</Label>
              <div className="relative">
                <Input
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => setShowNew(!showNew)}>
                  {showNew ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Confirm New Password</Label>
              <div className="relative">
                <Input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => setShowConfirm(!showConfirm)}>
                  {showConfirm ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                </button>
              </div>
            </div>
            <Button onClick={handleChangePassword} disabled={savingPassword}>{savingPassword ? "Updating..." : "Update Password"}</Button>
          </CardContent>
        </Card>

        {showBookingLink && (
          <Card className="shadow-brand-sm">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Link2 className="h-4 w-4" />Booking Link Settings</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Booking Username</Label>
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="e.g. rahul"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    className="max-w-xs"
                  />
                  <Button onClick={handleSaveUsername} disabled={savingUsername}>{savingUsername ? "Saving..." : "Save"}</Button>
                </div>
                <p className="text-xs text-muted-foreground">Only lowercase letters, numbers, and hyphens allowed.</p>
              </div>
              <div className="space-y-2">
                <Label>Your Booking Link</Label>
                <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                  <Link2 className="h-4 w-4 text-muted-foreground shrink-0" />
                  <code className="text-sm flex-1">{bookingLink}</code>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => { navigator.clipboard.writeText(`http://${bookingLink}`); toast({ title: "Copied!", description: "Booking link copied to clipboard." }); }}
                  >
                    <Copy className="h-4 w-4 mr-1" />Copy
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
