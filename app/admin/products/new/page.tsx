import { db } from "@/lib/db";
import { AdminProductForm } from "../product-form";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  const [categories, sellers] = await Promise.all([
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    db.seller.findMany({ where: { status: "APPROVED" }, orderBy: { storeName: "asc" }, select: { id: true, storeName: true } }),
  ]);

  return (
    <div className="max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Create New Product</h1>
        <p className="text-sm text-slate-500 mt-1">Add a new print-on-demand product to the marketplace</p>
      </div>
      <AdminProductForm categories={categories} sellers={sellers} mode="create" />
    </div>
  );
}
