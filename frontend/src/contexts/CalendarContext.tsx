import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const authHeaders = () => ({
  "Content-Type": "application/json",
  ...(localStorage.getItem("token") ? { Authorization: `Bearer ${localStorage.getItem("token")}` } : {}),
});

export interface CalEvent {
  id: number;
  title: string;
  time: string;
  date: string;
  client: string;
  phone?: string;
  location: string;
  type: "visit" | "call" | "meeting" | "task" | "zoom";
  status: "scheduled" | "completed" | "cancelled" | "rescheduled";
  description?: string;
  leadName?: string;
  propertyName?: string;
  zoomLink?: string;
}

function mapApiEventToCalEvent(r: any): CalEvent {
  return {
    id: r.id,
    title: r.title || "",
    time: r.time || "",
    date: r.date || "",
    client: r.client || "",
    phone: r.phone,
    location: r.location || "",
    type: (r.type || "visit") as CalEvent["type"],
    status: (r.status || "scheduled") as CalEvent["status"],
    description: r.description,
    leadName: r.lead_name,
    propertyName: r.property_name,
    zoomLink: r.zoom_link,
  };
}

const realEstateEvents: CalEvent[] = [
  { id: 1, title: "Site Visit – 3BHK Andheri", time: "10:00 AM", date: "2026-03-07", client: "Rahul Sharma", phone: "9876543210", location: "Andheri West", type: "visit", status: "scheduled", leadName: "Rahul Sharma", propertyName: "3BHK Luxury Apt, Andheri" },
  { id: 2, title: "Follow-up Call", time: "2:00 PM", date: "2026-03-07", client: "Priya Patel", phone: "9876543211", location: "Phone", type: "call", status: "scheduled", leadName: "Priya Patel", propertyName: "2BHK Sea View, Worli" },
  { id: 3, title: "Property Inspection", time: "11:00 AM", date: "2026-03-08", client: "Amit Kumar", phone: "9876543212", location: "Bandra West", type: "visit", status: "completed", leadName: "Amit Kumar", propertyName: "4BHK Penthouse, Bandra" },
  { id: 4, title: "Property Discussion – Villa Project", time: "3:00 PM", date: "2026-03-08", client: "Sneha Reddy", phone: "9876543213", location: "Office", type: "meeting", status: "scheduled", leadName: "Sneha Reddy", propertyName: "Villa, Juhu" },
  { id: 5, title: "New Listing Shoot", time: "9:00 AM", date: "2026-03-09", client: "—", location: "Powai", type: "task", status: "scheduled", propertyName: "2BHK Lake View, Powai" },
  { id: 6, title: "Site Visit – 2BHK Powai", time: "4:00 PM", date: "2026-03-10", client: "Vikram Singh", phone: "9876543214", location: "Powai", type: "visit", status: "cancelled", leadName: "Vikram Singh", propertyName: "2BHK Lake View, Powai" },
  { id: 7, title: "Follow-up Meeting", time: "1:00 PM", date: "2026-03-11", client: "Meera Joshi", phone: "9876543215", location: "Office", type: "meeting", status: "rescheduled", leadName: "Meera Joshi", propertyName: "3BHK Garden, Thane" },
];

const carDealershipEvents: CalEvent[] = [
  { id: 1, title: "Test Drive – Hyundai Creta", time: "10:00 AM", date: "2026-03-07", client: "Aman Singh", phone: "9876543210", location: "Showroom", type: "visit", status: "scheduled", leadName: "Aman Singh", propertyName: "Hyundai Creta – Black" },
  { id: 2, title: "Follow-up Call", time: "2:00 PM", date: "2026-03-07", client: "Raj Verma", phone: "9876543211", location: "Phone", type: "call", status: "scheduled", leadName: "Raj Verma", propertyName: "BMW X5 – White" },
  { id: 3, title: "Car Consultation – BMW X5", time: "11:00 AM", date: "2026-03-08", client: "Raj Verma", phone: "9876543212", location: "Showroom", type: "meeting", status: "completed", leadName: "Raj Verma", propertyName: "BMW X5 – White" },
  { id: 4, title: "Test Drive – Honda City", time: "3:00 PM", date: "2026-03-08", client: "Sneha Reddy", phone: "9876543213", location: "Showroom", type: "visit", status: "scheduled", leadName: "Sneha Reddy", propertyName: "Honda City 2026 – Silver" },
  { id: 5, title: "Delivery Prep – Tata Nexon EV", time: "9:00 AM", date: "2026-03-09", client: "—", location: "Service Bay", type: "task", status: "scheduled", propertyName: "Tata Nexon EV – Blue" },
  { id: 6, title: "Test Drive – Maruti Brezza", time: "4:00 PM", date: "2026-03-10", client: "Vikram Singh", phone: "9876543214", location: "Showroom", type: "visit", status: "cancelled", leadName: "Vikram Singh", propertyName: "Maruti Brezza – Silver" },
  { id: 7, title: "Car Consultation – Tata Harrier", time: "1:00 PM", date: "2026-03-11", client: "Meera Joshi", phone: "9876543215", location: "Showroom", type: "meeting", status: "rescheduled", leadName: "Meera Joshi", propertyName: "Tata Harrier – Grey" },
];

const travelAgencyEvents: CalEvent[] = [
  { id: 1, title: "Tour Consultation – Dubai Tour Package", time: "10:00 AM", date: "2026-03-07", client: "Neha Gupta", phone: "9876543210", location: "Office", type: "visit", status: "scheduled", leadName: "Neha Gupta", propertyName: "Dubai Tour Package" },
  { id: 2, title: "Follow-up Call", time: "2:00 PM", date: "2026-03-07", client: "Arjun Mehta", phone: "9876543211", location: "Phone", type: "call", status: "scheduled", leadName: "Arjun Mehta", propertyName: "Thailand Vacation" },
  { id: 3, title: "Travel Planning – Thailand Vacation", time: "11:00 AM", date: "2026-03-08", client: "Arjun Mehta", phone: "9876543212", location: "Office", type: "meeting", status: "completed", leadName: "Arjun Mehta", propertyName: "Thailand Vacation" },
  { id: 4, title: "Tour Consultation – Europe 10-Day Tour", time: "3:00 PM", date: "2026-03-08", client: "Sneha Reddy", phone: "9876543213", location: "Office", type: "meeting", status: "scheduled", leadName: "Sneha Reddy", propertyName: "Europe 10-Day Tour" },
  { id: 5, title: "Itinerary Preparation – Bali Honeymoon", time: "9:00 AM", date: "2026-03-09", client: "—", location: "Office", type: "task", status: "scheduled", propertyName: "Bali Honeymoon Package" },
  { id: 6, title: "Tour Consultation – Rajasthan Heritage", time: "4:00 PM", date: "2026-03-10", client: "Vikram Singh", phone: "9876543214", location: "Office", type: "visit", status: "cancelled", leadName: "Vikram Singh", propertyName: "Rajasthan Heritage Tour" },
  { id: 7, title: "Travel Planning – Kerala Backwaters", time: "1:00 PM", date: "2026-03-11", client: "Meera Joshi", phone: "9876543215", location: "Office", type: "meeting", status: "rescheduled", leadName: "Meera Joshi", propertyName: "Kerala Backwaters Retreat" },
];

const otherBusinessEvents: CalEvent[] = [
  { id: 1, title: "Website Development Meeting", time: "10:00 AM", date: "2026-03-07", client: "Rohit Jain", phone: "9876543210", location: "Office", type: "visit", status: "scheduled", leadName: "Rohit Jain", propertyName: "Website Development" },
  { id: 2, title: "Follow-up Call", time: "2:00 PM", date: "2026-03-07", client: "Priya Sharma", phone: "9876543211", location: "Phone", type: "call", status: "scheduled", leadName: "Priya Sharma", propertyName: "Digital Marketing" },
  { id: 3, title: "Digital Marketing Consultation", time: "11:00 AM", date: "2026-03-08", client: "Priya Sharma", phone: "9876543212", location: "Office", type: "meeting", status: "completed", leadName: "Priya Sharma", propertyName: "Digital Marketing" },
  { id: 4, title: "Service Consultation – SEO Service", time: "3:00 PM", date: "2026-03-08", client: "Sneha Reddy", phone: "9876543213", location: "Office", type: "meeting", status: "scheduled", leadName: "Sneha Reddy", propertyName: "SEO Service" },
  { id: 5, title: "Graphic Design Review", time: "9:00 AM", date: "2026-03-09", client: "—", location: "Office", type: "task", status: "scheduled", propertyName: "Graphic Design" },
  { id: 6, title: "Client Appointment – Web App", time: "4:00 PM", date: "2026-03-10", client: "Vikram Singh", phone: "9876543214", location: "Office", type: "visit", status: "cancelled", leadName: "Vikram Singh", propertyName: "Website Development" },
  { id: 7, title: "Service Consultation – Branding", time: "1:00 PM", date: "2026-03-11", client: "Meera Joshi", phone: "9876543215", location: "Office", type: "meeting", status: "rescheduled", leadName: "Meera Joshi", propertyName: "Graphic Design" },
];

function getEventsForBusinessType(bt?: string): CalEvent[] {
  switch (bt) {
    case "car_dealership": return carDealershipEvents;
    case "travel_agency": return travelAgencyEvents;
    case "real_estate": return realEstateEvents;
    default: return otherBusinessEvents;
  }
}

interface CalendarContextType {
  events: CalEvent[];
  addEvent: (event: Omit<CalEvent, "id">) => void | Promise<void>;
  updateEvent: (id: number, updates: Partial<CalEvent>) => void;
  bookingUsername: string;
  setBookingUsername: (u: string) => void;
}

const CalendarContext = createContext<CalendarContextType | null>(null);

export function CalendarProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [events, setEvents] = useState<CalEvent[]>([]);
  const [bookingUsername, setBookingUsernameState] = useState(user?.bookingUsername || "sarah-johnson");
  useEffect(() => {
    if (user?.bookingUsername) setBookingUsernameState(user.bookingUsername);
  }, [user?.bookingUsername]);
  const setBookingUsername = (u: string) => setBookingUsernameState(u);

  const refreshEvents = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/calendar/events`, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        const mapped = Array.isArray(data) ? data.map(mapApiEventToCalEvent) : [];
        setEvents(mapped.length > 0 ? mapped : getEventsForBusinessType(user?.businessType));
      } else {
        setEvents(getEventsForBusinessType(user?.businessType));
      }
    } catch {
      setEvents(getEventsForBusinessType(user?.businessType));
    }
  }, [user?.businessType]);

  useEffect(() => {
    refreshEvents();
  }, [refreshEvents]);

  const addEvent = useCallback(async (event: Omit<CalEvent, "id">) => {
    try {
      const res = await fetch(`${API_URL}/api/calendar/events`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          title: event.title,
          date: event.date,
          time: event.time,
          client: event.client,
          phone: event.phone,
          location: event.location,
          type: event.type,
          description: event.description,
          lead_name: event.leadName,
          property_name: event.propertyName,
          booking_username: user?.bookingUsername,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.id) {
        const created: CalEvent = { id: data.id, ...event };
        setEvents((prev) => [created, ...prev]);
      } else {
        setEvents((prev) => [{ id: Date.now(), ...event }, ...prev]);
      }
    } catch {
      setEvents((prev) => [{ id: Date.now(), ...event }, ...prev]);
    }
  }, [user?.bookingUsername]);

  const updateEvent = (id: number, updates: Partial<CalEvent>) => {
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)));
  };

  return (
    <CalendarContext.Provider value={{ events, addEvent, updateEvent, bookingUsername, setBookingUsername }}>
      {children}
    </CalendarContext.Provider>
  );
}

export function useCalendar() {
  const ctx = useContext(CalendarContext);
  if (!ctx) throw new Error("useCalendar must be used within CalendarProvider");
  return ctx;
}
