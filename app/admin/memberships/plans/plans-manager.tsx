"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";

interface Plan {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  interval: string;
  features: string[];
  isActive: boolean;
  stripePriceId: string;
  stripeProductId: string;
  subscriberCount: number;
}

export function PlansManager({ plans: initialPlans }: { plans: Plan[] }) {
  const router = useRouter();
  const [plans, setPlans] = useState(initialPlans);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [interval, setInterval] = useState("month");
  const [features, setFeatures] = useState("");
  const [stripePriceId, setStripePriceId] = useState("");
  const [stripeProductId, setStripeProductId] = useState("");

  const handleCreate = async () => {
    if (!name.trim() || !price || !stripePriceId || !stripeProductId) return;
    setSaving(true);

    const body = {
      name: name.trim(),
      slug:
        slug.trim() ||
        name
          .toLowerCase()
          .replace(/[^\w\s-]/g, "")
          .replace(/[\s_]+/g, "-")
          .replace(/^-+|-+$/g, ""),
      description: description.trim(),
      price: Math.round(parseFloat(price) * 100),
      interval,
      features: features
        .split(",")
        .map((f) => f.trim())
        .filter(Boolean),
      stripePriceId: stripePriceId.trim(),
      stripeProductId: stripeProductId.trim(),
    };

    const res = await fetch("/api/admin/memberships/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      setName("");
      setSlug("");
      setDescription("");
      setPrice("");
      setInterval("month");
      setFeatures("");
      setStripePriceId("");
      setStripeProductId("");
      setShowForm(false);
      router.refresh();
    }
    setSaving(false);
  };

  const handleToggleActive = async (planId: string, isActive: boolean) => {
    setTogglingId(planId);
    const res = await fetch(`/api/admin/memberships/plans/${planId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    });
    if (res.ok) {
      setPlans((prev) =>
        prev.map((p) => (p.id === planId ? { ...p, isActive } : p))
      );
    }
    setTogglingId(null);
  };

  const formatPrice = (cents: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => setShowForm(!showForm)} variant="outline">
          <Plus className="mr-1 h-4 w-4" />
          {showForm ? "Cancel" : "Add Plan"}
        </Button>
      </div>

      {showForm && (
        <div className="space-y-4 rounded-lg border p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Pro Plan"
              />
            </div>
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="pro-plan (auto-generated if empty)"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Access to all premium content"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Price ($)</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Interval</Label>
              <Select value={interval} onValueChange={setInterval}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="month">Monthly</SelectItem>
                  <SelectItem value="year">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Features (comma separated)</Label>
              <Input
                value={features}
                onChange={(e) => setFeatures(e.target.value)}
                placeholder="Feature 1, Feature 2"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Stripe Price ID</Label>
              <Input
                value={stripePriceId}
                onChange={(e) => setStripePriceId(e.target.value)}
                placeholder="price_..."
              />
            </div>
            <div className="space-y-2">
              <Label>Stripe Product ID</Label>
              <Input
                value={stripeProductId}
                onChange={(e) => setStripeProductId(e.target.value)}
                placeholder="prod_..."
              />
            </div>
          </div>
          <Button onClick={handleCreate} disabled={saving}>
            {saving ? "Creating..." : "Create Plan"}
          </Button>
        </div>
      )}

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-gray-500">
            <th className="pb-3 font-medium">Name</th>
            <th className="pb-3 font-medium text-right">Price</th>
            <th className="pb-3 font-medium">Interval</th>
            <th className="pb-3 font-medium text-center">Features</th>
            <th className="pb-3 font-medium text-center">Subscribers</th>
            <th className="pb-3 font-medium text-right">Active</th>
          </tr>
        </thead>
        <tbody>
          {plans.map((plan) => (
            <tr key={plan.id} className="border-b last:border-0">
              <td className="py-3">
                <p className="font-medium">{plan.name}</p>
                <p className="text-xs text-gray-500">{plan.slug}</p>
              </td>
              <td className="py-3 text-right">{formatPrice(plan.price)}</td>
              <td className="py-3">
                <Badge variant="outline">{plan.interval}</Badge>
              </td>
              <td className="py-3 text-center">{plan.features.length}</td>
              <td className="py-3 text-center">{plan.subscriberCount}</td>
              <td className="py-3 text-right">
                <Switch
                  checked={plan.isActive}
                  onCheckedChange={(checked) =>
                    handleToggleActive(plan.id, checked)
                  }
                  disabled={togglingId === plan.id}
                />
              </td>
            </tr>
          ))}
          {plans.length === 0 && (
            <tr>
              <td colSpan={6} className="py-8 text-center text-gray-500">
                No plans configured yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
