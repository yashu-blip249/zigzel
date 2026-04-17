"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { FileUpload } from "@/components/file-upload";
import {
  Select, SelectTrigger, SelectContent, SelectItem, SelectValue,
} from "@/components/ui/select";
import { Save, Eye, Archive, X, Plus, Info, AlertCircle } from "lucide-react";

interface Category { id: string; name: string; }
interface SellerOption { id: string; storeName: string; }
interface FileData { key: string; name: string; size: number; type: string; }

interface ProductData {
  id?: string; title?: string; slug?: string; shortDescription?: string;
  description?: string; price?: number; compareAtPrice?: number | null;
  categoryId?: string; sellerId?: string | null; tags?: string[];
  isFeatured?: boolean; membersOnly?: boolean; status?: string;
  previewImageKey?: string; fileKey?: string; fileName?: string;
  fileSize?: number; fileType?: string; metaTitle?: string; metaDescription?: string;
}

interface AdminProductFormProps {
  categories: Category[]; sellers: SellerOption[];
  initialData?: ProductData; mode: "create" | "edit";
}

export function AdminProductForm({ categories, sellers, initialData, mode }: AdminProductFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("basic");

  // Basic info
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [shortDescription, setShortDescription] = useState(initialData?.shortDescription ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [categoryId, setCategoryId] = useState(initialData?.categoryId ?? "");
  const [sellerId, setSellerId] = useState(initialData?.sellerId ?? "platform");

  // Pricing
  const [price, setPrice] = useState(initialData?.price ? (initialData.price / 100).toString() : "");
  const [compareAtPrice, setCompareAtPrice] = useState(initialData?.compareAtPrice ? (initialData.compareAtPrice / 100).toString() : "");

  // Tags
  const [tags, setTags] = useState<string[]>(initialData?.tags ?? []);
  const [tagInput, setTagInput] = useState("");

  // Files
  const [productFile, setProductFile] = useState<FileData | null>(
    initialData?.fileKey ? { key: initialData.fileKey, name: initialData.fileName || "", size: initialData.fileSize || 0, type: initialData.fileType || "" } : null
  );
  const [previewImage, setPreviewImage] = useState<FileData | null>(
    initialData?.previewImageKey ? { key: initialData.previewImageKey, name: "preview", size: 0, type: "image" } : null
  );

  // Settings
  const [status, setStatus] = useState(initialData?.status ?? "DRAFT");
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured ?? false);
  const [membersOnly, setMembersOnly] = useState(initialData?.membersOnly ?? false);

  // SEO
  const [metaTitle, setMetaTitle] = useState(initialData?.metaTitle ?? "");
  const [metaDescription, setMetaDescription] = useState(initialData?.metaDescription ?? "");

  useEffect(() => {
    if (mode === "create" && title) {
      setSlug(title.toLowerCase().replace(/[^\w\s-]/g, "").replace(/[\s_]+/g, "-").replace(/^-+|-+$/g, ""));
    }
  }, [title, mode]);

  function addTag(e: React.KeyboardEvent) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const t = tagInput.trim().toLowerCase();
      if (t && !tags.includes(t)) setTags([...tags, t]);
      setTagInput("");
    }
  }

  function removeTag(tag: string) {
    setTags(tags.filter((t) => t !== tag));
  }

  async function handleSubmit(submitStatus?: string) {
    if (!title || !shortDescription || !categoryId || !price) {
      setError("Please fill in all required fields");
      return;
    }
    if (!productFile || !previewImage) {
      setError("Please upload both a product file and preview image");
      return;
    }
    setError("");
    setSaving(true);

    const body = {
      title, slug, shortDescription, description,
      price: Math.round(parseFloat(price) * 100),
      compareAtPrice: compareAtPrice ? Math.round(parseFloat(compareAtPrice) * 100) : null,
      categoryId,
      sellerId: sellerId === "platform" ? null : sellerId,
      tags, isFeatured, membersOnly,
      status: submitStatus || status,
      previewImageKey: previewImage.key,
      fileKey: productFile.key,
      fileName: productFile.name,
      fileSize: productFile.size,
      fileType: productFile.type,
      metaTitle: metaTitle || null,
      metaDescription: metaDescription || null,
    };

    const url = mode === "create" ? "/api/admin/products" : `/api/admin/products/${initialData?.id}`;
    const method = mode === "create" ? "POST" : "PATCH";

    try {
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (res.ok) {
        router.push("/admin/products");
      } else {
        const data = await res.json();
        setError(data.error || "Failed to save product");
        setSaving(false);
      }
    } catch {
      setError("Network error. Please try again.");
      setSaving(false);
    }
  }

  const tabs = [
    { id: "basic", label: "Basic Info" },
    { id: "media", label: "Media & Files" },
    { id: "pricing", label: "Pricing" },
    { id: "seo", label: "SEO" },
    { id: "settings", label: "Settings" },
  ];

  return (
    <div className="space-y-6">
      {/* Top action bar */}
      <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200/60 p-4 sticky top-4 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <Badge variant={status === "PUBLISHED" ? "default" : status === "DRAFT" ? "secondary" : "warning"} className="text-xs">
            {status}
          </Badge>
          <span className="text-sm text-slate-500">{mode === "create" ? "New listing" : `Editing: ${title || "Untitled"}`}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => router.push("/admin/products")}>
            Cancel
          </Button>
          {status !== "PUBLISHED" && (
            <Button variant="outline" size="sm" onClick={() => handleSubmit("DRAFT")} disabled={saving}>
              <Save className="h-3.5 w-3.5 mr-1.5" />
              Save Draft
            </Button>
          )}
          <Button variant="accent" size="sm" onClick={() => handleSubmit("PUBLISHED")} disabled={saving}>
            {saving ? (
              <><svg className="h-3.5 w-3.5 animate-spin mr-1.5" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" /></svg>Saving...</>
            ) : (
              <><Eye className="h-3.5 w-3.5 mr-1.5" />Publish</>
            )}
          </Button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Tab navigation */}
      <div className="flex gap-1 bg-slate-100 rounded-xl p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="bg-white rounded-2xl border border-slate-200/60 p-6 sm:p-8">
        {/* BASIC INFO */}
        {activeTab === "basic" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">Product Information</h3>
              <p className="text-sm text-slate-500">Core details about your mental health resource</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-medium">Product Title <span className="text-red-500">*</span></Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. CBT Thought Record Worksheet Bundle" className="h-12 text-base" required />
              <p className="text-xs text-slate-400">Choose a clear, descriptive title that therapists and clients will search for</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug" className="text-sm font-medium">URL Slug</Label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-400 shrink-0">zivowan.com/shop/</span>
                <Input id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} className="font-mono text-sm" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="shortDescription" className="text-sm font-medium">Short Description <span className="text-red-500">*</span></Label>
              <Textarea id="shortDescription" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} rows={3} maxLength={300} placeholder="Briefly describe what's included and who it's for..." className="resize-none" />
              <div className="flex justify-between">
                <p className="text-xs text-slate-400">Appears in search results and product cards</p>
                <p className="text-xs text-slate-400">{shortDescription.length}/300</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-medium">Full Description</Label>
              <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={10} placeholder="Detailed description of the product: what's included, how to use it, who it's for, file format details..." className="resize-none" />
              <p className="text-xs text-slate-400">Supports detailed descriptions. Be specific about contents, page count, and usage instructions.</p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Category <span className="text-red-500">*</span></Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger className="h-12"><SelectValue placeholder="Select a category" /></SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Seller / Creator</Label>
                <Select value={sellerId} onValueChange={setSellerId}>
                  <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="platform">Platform (Zivowan)</SelectItem>
                    {sellers.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.storeName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Tags</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1 pr-1">
                    {tag}
                    <button onClick={() => removeTag(tag)} className="ml-1 hover:text-red-500"><X className="h-3 w-3" /></button>
                  </Badge>
                ))}
              </div>
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={addTag}
                placeholder="Type a tag and press Enter (e.g. cbt, anxiety, worksheet)"
              />
              <p className="text-xs text-slate-400">Tags help buyers find your product. Add relevant therapy modalities, conditions, and formats.</p>
            </div>
          </div>
        )}

        {/* MEDIA & FILES */}
        {activeTab === "media" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">Media & Files</h3>
              <p className="text-sm text-slate-500">Upload your product file and preview image</p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <FileUpload
                  label="Product File (PDF, ZIP, DOCX)"
                  type="file"
                  accept=".pdf,.zip,.epub,.docx,.xlsx,.pptx"
                  maxSizeMB={100}
                  value={productFile}
                  onChange={setProductFile}
                />
                <div className="mt-3 flex items-start gap-2 p-3 rounded-xl bg-blue-50 border border-blue-100">
                  <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-700">This is the file buyers will download after purchase. Supported: PDF, ZIP, DOCX, XLSX, PPTX, EPUB. Max 100MB.</p>
                </div>
              </div>
              <div>
                <FileUpload
                  label="Preview Image / Cover"
                  type="image"
                  accept="image/png,image/jpeg,image/webp"
                  maxSizeMB={10}
                  value={previewImage}
                  onChange={setPreviewImage}
                />
                <div className="mt-3 flex items-start gap-2 p-3 rounded-xl bg-blue-50 border border-blue-100">
                  <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-700">Recommended: 1200x900px or 4:3 ratio. This appears on the product card and detail page. Use a professional mockup of your product.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PRICING */}
        {activeTab === "pricing" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">Pricing</h3>
              <p className="text-sm text-slate-500">Set your product price and optional discount</p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 max-w-lg">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Price (USD) <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">$</span>
                  <Input type="number" step="0.01" min="0.99" value={price} onChange={(e) => setPrice(e.target.value)} className="pl-8 h-12 text-lg font-semibold" placeholder="14.99" required />
                </div>
                <p className="text-xs text-slate-400">Minimum price: $0.99</p>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Compare at Price</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">$</span>
                  <Input type="number" step="0.01" min="0" value={compareAtPrice} onChange={(e) => setCompareAtPrice(e.target.value)} className="pl-8 h-12" placeholder="24.99" />
                </div>
                <p className="text-xs text-slate-400">Set a higher price to show a discount badge. Leave empty for no discount.</p>
              </div>
            </div>

            {price && compareAtPrice && parseFloat(compareAtPrice) > parseFloat(price) && (
              <div className="p-4 rounded-xl bg-green-50 border border-green-200 max-w-lg">
                <p className="text-sm font-semibold text-green-800">
                  Discount: {Math.round((1 - parseFloat(price) / parseFloat(compareAtPrice)) * 100)}% off
                </p>
                <p className="text-xs text-green-600 mt-0.5">
                  Buyers save ${(parseFloat(compareAtPrice) - parseFloat(price)).toFixed(2)} on this product
                </p>
              </div>
            )}

            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 max-w-lg">
              <p className="text-sm font-semibold text-amber-800">Revenue split</p>
              <p className="text-xs text-amber-700 mt-1">Platform products: you keep 100%. Seller products: seller gets 80%, platform keeps 20%.</p>
            </div>
          </div>
        )}

        {/* SEO */}
        {activeTab === "seo" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">Search Engine Optimization</h3>
              <p className="text-sm text-slate-500">Optimize how this product appears in Google search results</p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">SEO Title</Label>
              <Input value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} placeholder={title || "Product title"} maxLength={70} />
              <div className="flex justify-between">
                <p className="text-xs text-slate-400">Leave empty to use the product title</p>
                <p className="text-xs text-slate-400">{(metaTitle || title).length}/70</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">SEO Description</Label>
              <Textarea value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} placeholder={shortDescription || "Product description"} rows={3} maxLength={160} className="resize-none" />
              <div className="flex justify-between">
                <p className="text-xs text-slate-400">Leave empty to use the short description</p>
                <p className="text-xs text-slate-400">{(metaDescription || shortDescription).length}/160</p>
              </div>
            </div>

            {/* Preview */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-400 mb-2">Search result preview</p>
              <p className="text-blue-700 text-base font-medium truncate">{metaTitle || title || "Product Title"} | Zivowan</p>
              <p className="text-green-700 text-xs truncate">zivowan.com/shop/{slug || "product-slug"}</p>
              <p className="text-sm text-slate-600 mt-1 line-clamp-2">{metaDescription || shortDescription || "Product description will appear here..."}</p>
            </div>
          </div>
        )}

        {/* SETTINGS */}
        {activeTab === "settings" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">Product Settings</h3>
              <p className="text-sm text-slate-500">Visibility, featuring, and access control</p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="h-12 max-w-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="DRAFT">Draft — Not visible to buyers</SelectItem>
                  <SelectItem value="PUBLISHED">Published — Live on marketplace</SelectItem>
                  <SelectItem value="ARCHIVED">Archived — Hidden from marketplace</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-4 divide-y divide-slate-100">
              <div className="flex items-center justify-between pt-4">
                <div>
                  <p className="text-sm font-medium text-slate-900">Featured Product</p>
                  <p className="text-xs text-slate-500 mt-0.5">Show in featured sections and homepage. Gets a "Featured" badge.</p>
                </div>
                <Switch checked={isFeatured} onCheckedChange={setIsFeatured} />
              </div>
              <div className="flex items-center justify-between pt-4">
                <div>
                  <p className="text-sm font-medium text-slate-900">Members Only</p>
                  <p className="text-xs text-slate-500 mt-0.5">Only accessible to users with an active membership subscription.</p>
                </div>
                <Switch checked={membersOnly} onCheckedChange={setMembersOnly} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom action bar */}
      <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200/60 p-4">
        <Button variant="outline" onClick={() => router.push("/admin/products")}>Cancel</Button>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => handleSubmit("DRAFT")} disabled={saving}>Save as Draft</Button>
          <Button variant="accent" onClick={() => handleSubmit("PUBLISHED")} disabled={saving}>
            {saving ? "Publishing..." : "Publish Product"}
          </Button>
        </div>
      </div>
    </div>
  );
}
