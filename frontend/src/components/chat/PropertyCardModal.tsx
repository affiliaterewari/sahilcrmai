import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Home, Car, Package, Briefcase } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const mockProperties = [
  { id: 1, title: "3BHK Apartment", location: "Andheri West", price: "₹1.2 Cr", image: "/placeholder.svg", sqft: "1,450 sq ft" },
  { id: 2, title: "2BHK Flat", location: "Bandra East", price: "₹95 Lakh", image: "/placeholder.svg", sqft: "1,100 sq ft" },
  { id: 3, title: "4BHK Villa", location: "Powai", price: "₹2.5 Cr", image: "/placeholder.svg", sqft: "2,200 sq ft" },
  { id: 4, title: "1BHK Studio", location: "Goregaon West", price: "₹55 Lakh", image: "/placeholder.svg", sqft: "650 sq ft" },
];

const mockCars = [
  { id: 1, title: "Honda City 2026", location: "White", price: "₹12.5 Lakh", image: "/placeholder.svg", sqft: "Petrol · Automatic" },
  { id: 2, title: "Hyundai Creta", location: "Black", price: "₹15.2 Lakh", image: "/placeholder.svg", sqft: "Diesel · Manual" },
  { id: 3, title: "Maruti Brezza", location: "Silver", price: "₹10.8 Lakh", image: "/placeholder.svg", sqft: "Petrol · Automatic" },
  { id: 4, title: "Tata Nexon EV", location: "Blue", price: "₹16.5 Lakh", image: "/placeholder.svg", sqft: "Electric · Automatic" },
];

const mockPackages = [
  { id: 1, title: "Bali Honeymoon Package", location: "7 Days · 6 Nights", price: "₹85,000", image: "/placeholder.svg", sqft: "Flights + Hotel" },
  { id: 2, title: "Europe 10-Day Tour", location: "10 Days · 9 Nights", price: "₹2.5 Lakh", image: "/placeholder.svg", sqft: "5 Countries" },
  { id: 3, title: "Kerala Backwaters Retreat", location: "5 Days · 4 Nights", price: "₹45,000", image: "/placeholder.svg", sqft: "Houseboat + Resort" },
  { id: 4, title: "Rajasthan Heritage Tour", location: "6 Days · 5 Nights", price: "₹55,000", image: "/placeholder.svg", sqft: "3 Cities" },
];

const mockServices = [
  { id: 1, title: "Website Development", location: "Full Stack", price: "₹50,000", image: "/placeholder.svg", sqft: "4-6 Weeks" },
  { id: 2, title: "Digital Marketing", location: "SEO + Ads", price: "₹25,000/mo", image: "/placeholder.svg", sqft: "Monthly Package" },
  { id: 3, title: "Graphic Design", location: "Branding", price: "₹15,000", image: "/placeholder.svg", sqft: "Logo + Identity" },
  { id: 4, title: "SEO Service", location: "On-Page + Off-Page", price: "₹20,000/mo", image: "/placeholder.svg", sqft: "Monthly Package" },
];

const businessConfig: Record<string, { title: string; icon: typeof Home; items: typeof mockProperties }> = {
  real_estate: { title: "Send Property Card", icon: Home, items: mockProperties },
  car_dealership: { title: "Send Car Card", icon: Car, items: mockCars },
  travel_agency: { title: "Send Tour Package", icon: Package, items: mockPackages },
  other: { title: "Send Product / Service", icon: Briefcase, items: mockServices },
};

interface PropertyCardModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (property: typeof mockProperties[0]) => void;
}

export default function PropertyCardModal({ open, onClose, onSelect }: PropertyCardModalProps) {
  const { user } = useAuth();
  const bt = user?.businessType || "real_estate";
  const config = businessConfig[bt] || businessConfig.other;
  const Icon = config.icon;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{config.title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 max-h-[400px] overflow-y-auto">
          {config.items.map((p) => (
            <Card
              key={p.id}
              className="p-3 cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() => { onSelect(p); onClose(); }}
            >
              <div className="flex gap-3 items-center">
                <div className="h-14 w-14 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-foreground">{p.title}</p>
                  <p className="text-xs text-muted-foreground">{p.location} · {p.sqft}</p>
                  <p className="text-sm font-semibold text-primary">{p.price}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export { mockProperties };
