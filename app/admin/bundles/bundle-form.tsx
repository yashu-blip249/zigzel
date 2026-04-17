"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { X, Search } from "lucide-react";

interface Product {
  id: string;
  title: string;
  price: number;
}

interface BundleData {
  id?: string;
  title?: string;
  slug?: string;
  shortDescription?: string;
  description?: string;
  price?: number;
  compareAtPrice?: number | null;
  productIds?: string[];
}

interface BundleFormProps {
  mode: "create" | "edit";
  initialData?: BundleData;
  initialProducts?: Product[];
}

export function BundleForm({
  mode,
  initialData,
  initialProducts = [],
}: BundleFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [shortDescription, setShortDescription] = useState(
    initialData?.shortDescription ?? ""
  );
  const [description, setDescription] = useState(
    initialData?.description ?? ""
  );
  const [price, setPrice] = useState(
    initialData?.price ? (initialData.price / 100).toString() : ""
  );
  const [compareAtPrice, setCompareAtPrice] = useState(
    initialData?.compareAtPrice
      ? (initialData.compareAtPrice / 100).toString()
      : ""
  );
  const [selectedProducts, setSelectedProducts] =
    useState<Product[]>(initialProducts);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (mode === "create" && title) {
      setSlug(
        title
          .toLowerCase()
          .replace(/[^\w\s-]/g, "")
          .replace(/[\s_]+/g, "-")
          .replace(/^-+|-+$/g, "")
      );
    }
  }, [title, mode]);

  useEffect(() => {
    fetch("/api/admin/products?limit=100")
      .then((res) => res.json())
      .then((data) => {
        if (data.products) {
          setAllProducts(
            data.products.map((p: { id: string; title: string; price: number }) => ({
              id: p.id,
              title: p.title,
              price: p.price,
            }))
          );
        }
      });
  }, []);

  const filteredProducts = allProducts.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !selectedProducts.some((sp) => sp.id === p.id)
  );

  const addProduct = (product: Product) => {
    setSelectedProducts((prev) => [...prev, product]);
    setSearchQuery("");
  };

  const removeProduct = (productId: string) => {
    setSelectedProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProducts.length === 0) {
      alert("Please add at least one product to the bundle.");
      return;
    }
    setSaving(true);

    const body = {
      title,
      slug,
      shortDescription,
      description,
      price: Math.round(parseFloat(price) * 100),
      compareAtPrice: compareAtPrice
        ? Math.round(parseFloat(compareAtPrice) * 100)
        : null,
      previewImageKey: "placeholder",
      productIds: selectedProducts.map((p) => p.id),
    };

    const url =
      mode === "create"
        ? "/api/admin/bundles"
        : `/api/admin/bundles/${initialData?.id}`;
    const method = mode === "create" ? "POST" : "PATCH";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      router.push("/admin/bundles");
    } else {
      alert("Failed to save bundle.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="slug">Slug</Label>
          <Input
            id="slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="shortDescription">Short Description</Label>
        <Input
          id="shortDescription"
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          maxLength={300}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={6}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="price">Price ($)</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="compareAtPrice">Compare at Price ($)</Label>
          <Input
            id="compareAtPrice"
            type="number"
            step="0.01"
            min="0"
            value={compareAtPrice}
            onChange={(e) => setCompareAtPrice(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-4">
        <Label>Products in Bundle</Label>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search products to add..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        {searchQuery && filteredProducts.length > 0 && (
          <div className="max-h-48 overflow-y-auto rounded-lg border bg-white">
            {filteredProducts.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => addProduct(product)}
                className="flex w-full items-center justify-between px-4 py-2 text-left text-sm hover:bg-gray-50"
              >
                <span>{product.title}</span>
                <span className="text-gray-500">
                  ${(product.price / 100).toFixed(2)}
                </span>
              </button>
            ))}
          </div>
        )}

        {selectedProducts.length > 0 && (
          <div className="space-y-2">
            {selectedProducts.map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <span className="text-sm font-medium">{product.title}</span>
                <button
                  type="button"
                  onClick={() => removeProduct(product.id)}
                  className="text-gray-400 hover:text-red-500"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {selectedProducts.length === 0 && (
          <p className="text-sm text-gray-500">
            No products selected. Search above to add products.
          </p>
        )}
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>
          {saving
            ? "Saving..."
            : mode === "create"
              ? "Create Bundle"
              : "Update Bundle"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/bundles")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
