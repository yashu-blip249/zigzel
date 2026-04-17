"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Zap, Plus, Search, Trash2, Clock } from "lucide-react";

interface FlashSale {
  id: string;
  productId: string;
  salePrice: number;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
  product: { id: string; title: string; price: number; slug: string };
}

interface SearchProduct {
  id: string;
  title: string;
  slug: string;
  price: number;
}

function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(d));
}

export default function AdminFlashSalesPage() {
  const [sales, setSales] = useState<FlashSale[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("active");

  // Form
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchProduct[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<SearchProduct | null>(null);
  const [salePrice, setSalePrice] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");

  async function loadSales() {
    try {
      const res = await fetch("/api/admin/flash-sales");
      if (res.ok) setSales(await res.json());
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSales();
  }, []);

  const searchProducts = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      const res = await fetch(`/api/admin/products/search?q=${encodeURIComponent(query)}`);
      if (res.ok) setSearchResults(await res.json());
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery) searchProducts(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, searchProducts]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProduct) return;
    setSubmitting(true);
    try {
      await fetch("/api/admin/flash-sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProduct.id,
          salePrice: Math.round(parseFloat(salePrice) * 100),
          startsAt,
          endsAt,
        }),
      });
      setShowForm(false);
      setSelectedProduct(null);
      setSearchQuery("");
      setSalePrice("");
      setStartsAt("");
      setEndsAt("");
      loadSales();
    } catch {
      // silently fail
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteSale(id: string) {
    try {
      await fetch(`/api/admin/flash-sales/${id}`, { method: "DELETE" });
      loadSales();
    } catch {
      // silently fail
    }
  }

  const now = new Date();
  const activeSales = sales.filter((s) => s.isActive && new Date(s.startsAt) <= now && new Date(s.endsAt) > now);
  const upcomingSales = sales.filter((s) => s.isActive && new Date(s.startsAt) > now);
  const expiredSales = sales.filter((s) => !s.isActive || new Date(s.endsAt) <= now);

  const filteredSales =
    activeTab === "active" ? activeSales :
    activeTab === "upcoming" ? upcomingSales :
    expiredSales;

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Flash Sales</h1>
          <p className="text-sm text-slate-500 mt-1">Create time-limited deals</p>
        </div>
        <Button variant="accent" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-1.5" />
          New Flash Sale
        </Button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="premium-card rounded-2xl bg-white p-6 mb-8 animate-fade-in">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Create Flash Sale</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            {/* Product picker */}
            <div>
              <Label>Product</Label>
              {selectedProduct ? (
                <div className="mt-1.5 flex items-center justify-between gap-3 rounded-lg bg-amber-50 border border-amber-200 px-4 py-2.5">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{selectedProduct.title}</p>
                    <p className="text-xs text-slate-500">Current price: {formatPrice(selectedProduct.price)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="relative mt-1.5">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for a product..."
                    className="pl-9"
                  />
                  {searchResults.length > 0 && searchQuery && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                      {searchResults.map((product) => (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => {
                            setSelectedProduct(product);
                            setSearchQuery("");
                            setSearchResults([]);
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-slate-50 text-sm flex items-center justify-between"
                        >
                          <span className="truncate">{product.title}</span>
                          <span className="text-xs text-slate-400">{formatPrice(product.price)}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Sale Price ($)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={salePrice}
                  onChange={(e) => setSalePrice(e.target.value)}
                  placeholder="9.99"
                  className="mt-1.5"
                  required
                />
              </div>
              <div>
                <Label>Starts At</Label>
                <Input
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                  className="mt-1.5"
                  required
                />
              </div>
              <div>
                <Label>Ends At</Label>
                <Input
                  type="datetime-local"
                  value={endsAt}
                  onChange={(e) => setEndsAt(e.target.value)}
                  className="mt-1.5"
                  required
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button type="submit" variant="accent" disabled={submitting || !selectedProduct}>
                {submitting ? "Creating..." : "Create Flash Sale"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Sales Table */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="active">Active ({activeSales.length})</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming ({upcomingSales.length})</TabsTrigger>
          <TabsTrigger value="expired">Expired ({expiredSales.length})</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab}>
          {loading ? (
            <div className="premium-card rounded-2xl bg-white p-6 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-1/3 mb-4" />
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="h-12 bg-slate-100 rounded-lg" />
                ))}
              </div>
            </div>
          ) : filteredSales.length === 0 ? (
            <div className="text-center py-20 premium-card rounded-2xl bg-white">
              <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-50 flex items-center justify-center mb-4">
                <Zap className="h-8 w-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No {activeTab} flash sales</h3>
              <p className="text-slate-500">Create a flash sale above to get started.</p>
            </div>
          ) : (
            <div className="premium-card rounded-2xl bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Product</th>
                      <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Original</th>
                      <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Sale Price</th>
                      <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Discount</th>
                      <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Start</th>
                      <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">End</th>
                      <th className="text-right p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredSales.map((sale) => {
                      const discount = Math.round(
                        (1 - sale.salePrice / sale.product.price) * 100
                      );
                      return (
                        <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-4 font-medium text-slate-900">{sale.product.title}</td>
                          <td className="p-4 text-slate-500 line-through">{formatPrice(sale.product.price)}</td>
                          <td className="p-4 font-bold text-red-600">{formatPrice(sale.salePrice)}</td>
                          <td className="p-4">
                            <Badge variant="destructive">-{discount}%</Badge>
                          </td>
                          <td className="p-4 text-slate-600 text-xs">{formatDate(sale.startsAt)}</td>
                          <td className="p-4 text-slate-600 text-xs">{formatDate(sale.endsAt)}</td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => deleteSale(sale.id)}
                              className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
