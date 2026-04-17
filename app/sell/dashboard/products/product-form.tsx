"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { FileUpload } from "@/components/file-upload";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";

interface Category {
  id: string;
  name: string;
}

interface FileData {
  key: string;
  name: string;
  size: number;
  type: string;
}

interface ProductData {
  id?: string;
  title?: string;
  slug?: string;
  shortDescription?: string;
  description?: string;
  price?: number;
  compareAtPrice?: number | null;
  categoryId?: string;
  tags?: string[];
  isFeatured?: boolean;
  membersOnly?: boolean;
  previewImageKey?: string;
  fileKey?: string;
  fileName?: string;
  fileSize?: number;
  fileType?: string;
}

interface ProductFormProps {
  categories: Category[];
  initialData?: ProductData;
  mode: "create" | "edit";
}

export function ProductForm({ categories, initialData, mode }: ProductFormProps) {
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
  const [categoryId, setCategoryId] = useState(initialData?.categoryId ?? "");
  const [tagsInput, setTagsInput] = useState(
    initialData?.tags?.join(", ") ?? ""
  );
  const [isFeatured, setIsFeatured] = useState(
    initialData?.isFeatured ?? false
  );
  const [membersOnly, setMembersOnly] = useState(
    initialData?.membersOnly ?? false
  );
  const [productFile, setProductFile] = useState<FileData | null>(
    initialData?.fileKey
      ? { key: initialData.fileKey, name: initialData.fileName || "", size: initialData.fileSize || 0, type: initialData.fileType || "" }
      : null
  );
  const [previewImage, setPreviewImage] = useState<FileData | null>(
    initialData?.previewImageKey
      ? { key: initialData.previewImageKey, name: "preview", size: 0, type: "image" }
      : null
  );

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    if (!productFile || !previewImage) {
      alert("Please upload both a product file and preview image.");
      setSaving(false);
      return;
    }

    const body = {
      title,
      slug,
      shortDescription,
      description,
      price: Math.round(parseFloat(price) * 100),
      compareAtPrice: compareAtPrice
        ? Math.round(parseFloat(compareAtPrice) * 100)
        : null,
      categoryId,
      tags: tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      isFeatured,
      membersOnly,
      previewImageKey: previewImage.key,
      fileKey: productFile.key,
      fileName: productFile.name,
      fileSize: productFile.size,
      fileType: productFile.type,
    };

    const url =
      mode === "create"
        ? "/api/seller/products"
        : `/api/seller/products/${initialData?.id}`;
    const method = mode === "create" ? "POST" : "PATCH";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      router.push("/sell/dashboard/products");
    } else {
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
          rows={8}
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

      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <Select value={categoryId} onValueChange={setCategoryId}>
          <SelectTrigger>
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tags">Tags (comma-separated)</Label>
        <Input
          id="tags"
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          placeholder="e.g. template, react, dashboard"
        />
      </div>

      <FileUpload
        label="Product File"
        type="file"
        accept=".pdf,.zip,.epub,.docx,.xlsx"
        maxSizeMB={50}
        value={productFile}
        onChange={setProductFile}
      />

      <FileUpload
        label="Preview Image"
        type="image"
        accept="image/png,image/jpeg,image/webp"
        maxSizeMB={10}
        value={previewImage}
        onChange={setPreviewImage}
      />

      <div className="flex items-center justify-between rounded-lg border p-4">
        <div>
          <p className="text-sm font-medium">Featured Product</p>
          <p className="text-xs text-gray-500">
            Show this product in featured sections.
          </p>
        </div>
        <Switch checked={isFeatured} onCheckedChange={setIsFeatured} />
      </div>

      <div className="flex items-center justify-between rounded-lg border p-4">
        <div>
          <p className="text-sm font-medium">Members Only</p>
          <p className="text-xs text-gray-500">
            Only available to membership subscribers.
          </p>
        </div>
        <Switch checked={membersOnly} onCheckedChange={setMembersOnly} />
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>
          {saving
            ? "Saving..."
            : mode === "create"
              ? "Create Product"
              : "Update Product"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/sell/dashboard/products")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
