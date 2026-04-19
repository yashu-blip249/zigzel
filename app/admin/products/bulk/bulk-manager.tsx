"use client";

import { useState, useRef } from "react";
import { Upload, Download, FileText, Trash2, Eye, EyeOff, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const SAMPLE_CSV = `title,shortDescription,price,compareAtPrice,categorySlug,status,isFeatured,tags
"Sample Worksheet","A helpful therapy worksheet for anxiety management.",12.99,,anxiety-stress,PUBLISHED,false,"anxiety,worksheet"
"CBT Journal","Guided CBT journal with daily exercises.",19.99,29.99,journals-workbooks,DRAFT,false,"cbt,journal"
"Meditation Guide","30-day meditation program for beginners.",9.99,,meditation-mindfulness,PUBLISHED,true,"meditation,beginners"`;

export function BulkManager() {
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [result, setResult] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleImport(file: File) {
    setImporting(true);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/products/import", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok) {
        setResult({ type: "success", message: `Imported ${data.imported} products.${data.errors?.length ? ` ${data.errors.length} errors.` : ""}` });
      } else {
        setResult({ type: "error", message: data.error || "Import failed" });
      }
    } catch {
      setResult({ type: "error", message: "Import failed" });
    } finally {
      setImporting(false);
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      const res = await fetch("/api/admin/products/export");
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `zivowan-products-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      setResult({ type: "success", message: "Products exported successfully." });
    } catch {
      setResult({ type: "error", message: "Export failed" });
    } finally {
      setExporting(false);
    }
  }

  function downloadSample() {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "zivowan-sample-import.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.name.endsWith(".csv") || file.type === "text/csv")) {
      handleImport(file);
    } else {
      setResult({ type: "error", message: "Please upload a CSV file." });
    }
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleImport(file);
    e.target.value = "";
  }

  return (
    <div className="space-y-6">
      {result && (
        <div className={`flex items-center gap-2 p-4 rounded-xl text-sm font-medium ${result.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
          {result.type === "success" ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {result.message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Import */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Upload className="h-4 w-4 text-amber-500" /> CSV Import
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${dragOver ? "border-amber-500 bg-amber-50" : "border-slate-200 hover:border-slate-300"}`}
            >
              <Upload className="h-8 w-8 text-slate-400 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-700">
                {importing ? "Importing..." : "Drop CSV file here or click to browse"}
              </p>
              <p className="text-xs text-slate-400 mt-1">CSV format with headers: title, shortDescription, price, categorySlug, status</p>
              <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFileSelect} />
            </div>
            <Button variant="outline" size="sm" onClick={downloadSample} className="w-full">
              <FileText className="h-3.5 w-3.5 mr-1.5" /> Download Sample CSV
            </Button>
          </CardContent>
        </Card>

        {/* Export */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Download className="h-4 w-4 text-amber-500" /> CSV Export
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-600">
              Export all products as a CSV file. Includes title, description, price, category, status, ratings, and tags.
            </p>
            <Button onClick={handleExport} disabled={exporting} className="w-full bg-amber-500 hover:bg-amber-600 text-white">
              <Download className="h-3.5 w-3.5 mr-1.5" />
              {exporting ? "Exporting..." : "Export All Products"}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Bulk Actions via API */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Eye className="h-4 w-4 text-amber-500" /> Bulk Actions API
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-slate-50 rounded-xl p-4 space-y-3 text-sm text-slate-600">
            <p className="font-medium text-slate-900">Use these API endpoints for bulk operations:</p>
            <div className="space-y-2 font-mono text-xs">
              <div className="bg-white rounded-lg p-3 border border-slate-200">
                <span className="text-emerald-600 font-bold">POST</span> /api/admin/products/bulk
                <p className="text-slate-500 mt-1 font-sans">Bulk create products from JSON</p>
                <code className="text-[11px] text-slate-400 block mt-1">{`{ "products": [{ "title", "shortDescription", "price", "categorySlug", "status" }] }`}</code>
              </div>
              <div className="bg-white rounded-lg p-3 border border-slate-200">
                <span className="text-blue-600 font-bold">PATCH</span> /api/admin/products/bulk
                <p className="text-slate-500 mt-1 font-sans">Bulk update status (Publish/Unpublish/Archive)</p>
                <code className="text-[11px] text-slate-400 block mt-1">{`{ "productIds": ["id1","id2"], "status": "PUBLISHED" }`}</code>
              </div>
              <div className="bg-white rounded-lg p-3 border border-slate-200">
                <span className="text-red-600 font-bold">DELETE</span> /api/admin/products/bulk
                <p className="text-slate-500 mt-1 font-sans">Bulk delete products</p>
                <code className="text-[11px] text-slate-400 block mt-1">{`{ "productIds": ["id1","id2"] }`}</code>
              </div>
              <div className="bg-white rounded-lg p-3 border border-slate-200">
                <span className="text-emerald-600 font-bold">POST</span> /api/admin/products/import
                <p className="text-slate-500 mt-1 font-sans">Import from CSV file (multipart/form-data)</p>
              </div>
              <div className="bg-white rounded-lg p-3 border border-slate-200">
                <span className="text-blue-600 font-bold">GET</span> /api/admin/products/export
                <p className="text-slate-500 mt-1 font-sans">Export all products as CSV download</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
