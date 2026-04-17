import { db } from "@/lib/db";
import { formatPrice, formatDate, formatNumber } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus, Package, Eye, Download, DollarSign } from "lucide-react";
import { AdminProductsFilter } from "./products-filter";
import { DeleteProductButton } from "./delete-product-button";
import { ProductImage } from "@/components/product-image";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string }>;
}) {
  const sp = await searchParams;
  const search = sp.search ?? "";
  const statusFilter = sp.status ?? "";

  const where: Record<string, unknown> = {};
  if (search) where.title = { contains: search, mode: "insensitive" };
  if (statusFilter && statusFilter !== "ALL") where.status = statusFilter;

  const [products, counts] = await Promise.all([
    db.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { name: true } },
        seller: { select: { storeName: true } },
      },
      take: 100,
    }),
    db.product.groupBy({
      by: ["status"],
      _count: true,
    }),
  ]);

  const totalProducts = counts.reduce((sum, c) => sum + c._count, 0);
  const published = counts.find((c) => c.status === "PUBLISHED")?._count ?? 0;
  const drafts = counts.find((c) => c.status === "DRAFT")?._count ?? 0;

  const statusConfig: Record<string, { variant: "default" | "secondary" | "warning" | "destructive"; dot: string }> = {
    PUBLISHED: { variant: "default", dot: "bg-emerald-500" },
    DRAFT: { variant: "secondary", dot: "bg-slate-400" },
    ARCHIVED: { variant: "warning", dot: "bg-amber-500" },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Products</h1>
          <p className="text-sm text-slate-500 mt-1">Manage your mental health resource catalog</p>
        </div>
        <Link href="/admin/products/new">
          <Button variant="accent" size="default">
            <Plus className="h-4 w-4 mr-1.5" />
            Add Product
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/60 p-5 flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center">
            <Package className="h-5 w-5 text-slate-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">{totalProducts}</p>
            <p className="text-xs text-slate-500">Total Products</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/60 p-5 flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center">
            <Eye className="h-5 w-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">{published}</p>
            <p className="text-xs text-slate-500">Published</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/60 p-5 flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center">
            <Package className="h-5 w-5 text-slate-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">{drafts}</p>
            <p className="text-xs text-slate-500">Drafts</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <AdminProductsFilter currentSearch={search} currentStatus={statusFilter} />

      {/* Product table */}
      <div className="bg-white rounded-2xl border border-slate-200/60 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50">
              <th className="text-left p-4 font-medium text-slate-500 text-xs uppercase tracking-wider">Product</th>
              <th className="text-left p-4 font-medium text-slate-500 text-xs uppercase tracking-wider">Category</th>
              <th className="text-left p-4 font-medium text-slate-500 text-xs uppercase tracking-wider">Status</th>
              <th className="text-right p-4 font-medium text-slate-500 text-xs uppercase tracking-wider">Price</th>
              <th className="text-center p-4 font-medium text-slate-500 text-xs uppercase tracking-wider">Downloads</th>
              <th className="text-left p-4 font-medium text-slate-500 text-xs uppercase tracking-wider">Date</th>
              <th className="text-right p-4 font-medium text-slate-500 text-xs uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const sc = statusConfig[product.status] || statusConfig.DRAFT;
              return (
                <tr key={product.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-xl overflow-hidden shrink-0">
                        <ProductImage category={product.category.name} title={product.title} className="h-full w-full" />
                      </div>
                      <div className="min-w-0">
                        <Link href={`/admin/products/${product.id}/edit`} className="font-semibold text-slate-900 hover:text-amber-600 transition-colors truncate block">
                          {product.title}
                        </Link>
                        <p className="text-xs text-slate-400 mt-0.5">{product.seller?.storeName || "Platform"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-sm text-slate-600">{product.category.name}</span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${sc.dot}`} />
                      <span className="text-sm text-slate-600">{product.status.charAt(0) + product.status.slice(1).toLowerCase()}</span>
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <span className="font-semibold text-slate-900">{formatPrice(product.price)}</span>
                    {product.compareAtPrice && (
                      <span className="text-xs text-slate-400 line-through ml-1">{formatPrice(product.compareAtPrice)}</span>
                    )}
                  </td>
                  <td className="p-4 text-center">
                    <span className="text-sm text-slate-600">{formatNumber(product.downloadCount)}</span>
                  </td>
                  <td className="p-4">
                    <span className="text-sm text-slate-500">{formatDate(product.createdAt)}</span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link href={`/shop/${product.slug}`} target="_blank">
                        <Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="h-3.5 w-3.5" /></Button>
                      </Link>
                      <Link href={`/admin/products/${product.id}/edit`}>
                        <Button variant="outline" size="sm">Edit</Button>
                      </Link>
                      <DeleteProductButton productId={product.id} />
                    </div>
                  </td>
                </tr>
              );
            })}
            {products.length === 0 && (
              <tr>
                <td colSpan={7} className="p-12 text-center">
                  <Package className="h-10 w-10 text-slate-200 mx-auto mb-3" />
                  <p className="text-slate-500 font-medium">No products found</p>
                  <p className="text-sm text-slate-400 mt-1">Try adjusting your search or filters</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
