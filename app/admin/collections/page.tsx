"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Layers, Plus, Trash2, Search, X, GripVertical } from "lucide-react";

interface Product {
  id: string;
  title: string;
  slug: string;
  price: number;
}

interface Collection {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  isPublished: boolean;
  sortOrder: number;
  _count: { items: number };
  items: Array<{
    id: string;
    product: { id: string; title: string; slug: string };
  }>;
}

function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export default function AdminCollectionsPage() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Create form state
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");

  // Product search
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);

  async function loadCollections() {
    try {
      const res = await fetch("/api/admin/collections");
      if (res.ok) setCollections(await res.json());
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCollections();
  }, []);

  function generateSlug(text: string) {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug: slug || generateSlug(title),
          description: description || null,
        }),
      });
      if (res.ok) {
        setShowForm(false);
        setTitle("");
        setSlug("");
        setDescription("");
        loadCollections();
      }
    } catch {
      // silently fail
    } finally {
      setSubmitting(false);
    }
  }

  async function togglePublished(id: string, current: boolean) {
    try {
      await fetch(`/api/admin/collections/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !current }),
      });
      loadCollections();
    } catch {
      // silently fail
    }
  }

  const searchProducts = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(`/api/admin/products/search?q=${encodeURIComponent(query)}`);
      if (res.ok) setSearchResults(await res.json());
    } catch {
      // silently fail
    } finally {
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery) searchProducts(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, searchProducts]);

  async function addProductToCollection(collectionId: string, productId: string) {
    try {
      await fetch(`/api/admin/collections/${collectionId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      loadCollections();
    } catch {
      // silently fail
    }
  }

  async function removeProductFromCollection(collectionId: string, itemId: string) {
    try {
      await fetch(`/api/admin/collections/${collectionId}/items/${itemId}`, {
        method: "DELETE",
      });
      loadCollections();
    } catch {
      // silently fail
    }
  }

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Collections</h1>
          <p className="text-sm text-slate-500 mt-1">Curate product collections for the storefront</p>
        </div>
        <Button variant="accent" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-1.5" />
          New Collection
        </Button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="premium-card rounded-2xl bg-white p-6 mb-8 animate-fade-in">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Create Collection</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Title</Label>
                <Input
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!slug) setSlug(generateSlug(e.target.value));
                  }}
                  placeholder="Starter Pack Essentials"
                  className="mt-1.5"
                  required
                />
              </div>
              <div>
                <Label>Slug</Label>
                <Input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="starter-pack-essentials"
                  className="mt-1.5 font-mono text-sm"
                />
              </div>
            </div>
            <div>
              <Label>Description (optional)</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="A curated selection of..."
                rows={2}
                className="mt-1.5"
              />
            </div>
            <div className="flex gap-3">
              <Button type="submit" variant="accent" disabled={submitting}>
                {submitting ? "Creating..." : "Create Collection"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Collections List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="premium-card rounded-2xl bg-white p-6 animate-pulse">
              <div className="h-5 bg-slate-200 rounded w-1/4 mb-3" />
              <div className="h-3 bg-slate-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : collections.length === 0 ? (
        <div className="text-center py-20 premium-card rounded-2xl bg-white">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-50 flex items-center justify-center mb-4">
            <Layers className="h-8 w-8 text-slate-300" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">No collections yet</h3>
          <p className="text-slate-500">Create your first collection above.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {collections.map((collection) => (
            <div key={collection.id} className="premium-card rounded-2xl bg-white overflow-hidden">
              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-lg font-bold text-slate-900">{collection.title}</h3>
                      {collection.isPublished ? (
                        <Badge variant="default">Published</Badge>
                      ) : (
                        <Badge variant="secondary">Draft</Badge>
                      )}
                      <Badge variant="accent">
                        {collection._count.items} {collection._count.items === 1 ? "item" : "items"}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-500 font-mono">/{collection.slug}</p>
                    {collection.description && (
                      <p className="text-sm text-slate-600 mt-2">{collection.description}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => togglePublished(collection.id, collection.isPublished)}
                    >
                      {collection.isPublished ? "Unpublish" : "Publish"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingId(editingId === collection.id ? null : collection.id)}
                    >
                      {editingId === collection.id ? "Close" : "Manage Items"}
                    </Button>
                  </div>
                </div>

                {/* Items management */}
                {editingId === collection.id && (
                  <div className="mt-6 border-t border-slate-100 pt-6 animate-fade-in">
                    {/* Search */}
                    <div className="relative mb-4">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search products to add..."
                        className="pl-9"
                      />
                      {searchResults.length > 0 && searchQuery && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                          {searchResults.map((product) => {
                            const alreadyAdded = collection.items.some(
                              (item) => item.product.id === product.id
                            );
                            return (
                              <button
                                key={product.id}
                                type="button"
                                onClick={() => {
                                  if (!alreadyAdded) {
                                    addProductToCollection(collection.id, product.id);
                                    setSearchQuery("");
                                    setSearchResults([]);
                                  }
                                }}
                                disabled={alreadyAdded}
                                className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-center justify-between text-sm disabled:opacity-50"
                              >
                                <span className="truncate">{product.title}</span>
                                {alreadyAdded ? (
                                  <span className="text-xs text-slate-400">Added</span>
                                ) : (
                                  <span className="text-xs text-amber-600 font-medium">+ Add</span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Current items */}
                    {collection.items.length === 0 ? (
                      <p className="text-sm text-slate-400 text-center py-4">
                        No products in this collection yet. Search above to add some.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {collection.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-4 py-2.5"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <GripVertical className="h-4 w-4 text-slate-300 flex-shrink-0" />
                              <span className="text-sm font-medium text-slate-700 truncate">
                                {item.product.title}
                              </span>
                            </div>
                            <button
                              onClick={() =>
                                removeProductFromCollection(collection.id, item.id)
                              }
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all flex-shrink-0"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
