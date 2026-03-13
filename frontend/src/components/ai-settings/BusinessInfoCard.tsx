import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";

interface Props {
  businessName: string;
  setBusinessName: (v: string) => void;
  businessType: string;
  setBusinessType: (v: string) => void;
  businessDescription: string;
  setBusinessDescription: (v: string) => void;
  businessAddress: string;
  setBusinessAddress: (v: string) => void;
  businessPhone: string;
  setBusinessPhone: (v: string) => void;
  cities: string[];
  setCities: (v: string[]) => void;
}

export default function BusinessInfoCard(props: Props) {
  const [cityInput, setCityInput] = useState("");

  const addCity = () => {
    const trimmed = cityInput.trim();
    if (trimmed && !props.cities.includes(trimmed)) {
      props.setCities([...props.cities, trimmed]);
      setCityInput("");
    }
  };

  const removeCity = (city: string) => {
    props.setCities(props.cities.filter((c) => c !== city));
  };

  return (
    <Card className="shadow-brand-sm">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Building2 className="h-4 w-4 text-primary" />
          Business Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Business Name <span className="text-destructive">*</span></Label>
          <Input placeholder="e.g. Skyline Realty" value={props.businessName} onChange={(e) => props.setBusinessName(e.target.value)} maxLength={100} />
        </div>
        <div className="space-y-2">
          <Label>Business Type <span className="text-destructive">*</span></Label>
          <Select value={props.businessType} onValueChange={props.setBusinessType}>
            <SelectTrigger><SelectValue placeholder="Select your business type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="real_estate">Real Estate</SelectItem>
              <SelectItem value="car_dealership">Car Dealership</SelectItem>
              <SelectItem value="travel_agency">Travel Agency</SelectItem>
              <SelectItem value="hospital_clinic">Hospital / Clinic</SelectItem>
              <SelectItem value="institute">Institute</SelectItem>
              <SelectItem value="restaurant">Restaurant</SelectItem>
              <SelectItem value="service_business">Service Business</SelectItem>
              <SelectItem value="ecommerce">Ecommerce</SelectItem>
              <SelectItem value="gym">Gym</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Business Description</Label>
          <Textarea rows={3} placeholder="Explain what your business does..." value={props.businessDescription} onChange={(e) => props.setBusinessDescription(e.target.value)} maxLength={1000} />
        </div>
        <div className="space-y-2">
          <Label>Business Address</Label>
          <Input placeholder="e.g. 123 MG Road, Gurgaon" value={props.businessAddress} onChange={(e) => props.setBusinessAddress(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Business Contact Phone</Label>
          <Input placeholder="e.g. +91 98765 43210" value={props.businessPhone} onChange={(e) => props.setBusinessPhone(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Cities You Serve</Label>
          <div className="flex gap-2">
            <Input placeholder="Add a city" value={cityInput} onChange={(e) => setCityInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCity())} />
            <Button type="button" variant="outline" size="sm" onClick={addCity}>Add</Button>
          </div>
          {props.cities.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {props.cities.map((city) => (
                <Badge key={city} variant="secondary" className="gap-1">
                  {city}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => removeCity(city)} />
                </Badge>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
