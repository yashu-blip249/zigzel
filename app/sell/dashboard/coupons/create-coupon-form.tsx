"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";

export function CreateSellerCouponForm() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [code, setCode] = useState("");
  const [type, setType] = useState("percentage");
  const [value, setValue] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/seller/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: code.toUpperCase(),
        type,
        value: type === "percentage" ? parseInt(value) : Math.round(parseFloat(value) * 100),
        maxUses: maxUses ? parseInt(maxUses) : null,
        expiresAt: expiresAt || null,
      }),
    });
    if (res.ok) {
      setCode(""); setValue(""); setMaxUses(""); setExpiresAt("");
      router.refresh();
    }
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <div className="space-y-1.5">
        <Label>Code</Label>
        <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="SUMMER20" required className="font-mono uppercase" />
      </div>
      <div className="space-y-1.5">
        <Label>Type</Label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="percentage">Percentage</SelectItem>
            <SelectItem value="fixed">Fixed Amount</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label>{type === "percentage" ? "Percent Off" : "Amount ($)"}</Label>
        <Input type="number" value={value} onChange={(e) => setValue(e.target.value)} placeholder={type === "percentage" ? "20" : "5.00"} required />
      </div>
      <div className="space-y-1.5">
        <Label>Max Uses</Label>
        <Input type="number" value={maxUses} onChange={(e) => setMaxUses(e.target.value)} placeholder="Unlimited" />
      </div>
      <div className="space-y-1.5">
        <Label>Expires</Label>
        <div className="flex gap-2">
          <Input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
          <Button type="submit" disabled={saving} className="shrink-0">{saving ? "..." : "Create"}</Button>
        </div>
      </div>
    </form>
  );
}
