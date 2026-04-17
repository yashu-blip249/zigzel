import { db } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AdminProductForm } from "../../product-form";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const product = await db.product.findUnique({ where: { id } });
  if (!product) notFound();

  const [categories, sellers] = await Promise.all([
    db.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    db.seller.findMany({
      where: { status: "APPROVED" },
      orderBy: { storeName: "asc" },
      select: { id: true, storeName: true },
    }),
  ]);

  const descriptionText =
    typeof product.description === "string"
      ? product.description
      : JSON.stringify(product.description);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Edit Product</h1>
      <Card>
        <CardHeader>
          <CardTitle>Product Details</CardTitle>
        </CardHeader>
        <CardContent>
          <AdminProductForm
            categories={categories}
            sellers={sellers}
            mode="edit"
            initialData={{
              id: product.id,
              title: product.title,
              slug: product.slug,
              shortDescription: product.shortDescription,
              description: descriptionText,
              price: product.price,
              compareAtPrice: product.compareAtPrice,
              categoryId: product.categoryId,
              sellerId: product.sellerId,
              tags: product.tags,
              isFeatured: product.isFeatured,
              membersOnly: product.membersOnly,
              status: product.status,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
