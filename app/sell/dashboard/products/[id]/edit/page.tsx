import { requireSeller } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ProductForm } from "../../product-form";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { seller } = await requireSeller();

  const product = await db.product.findUnique({
    where: { id, sellerId: seller.id },
  });

  if (!product) notFound();

  const categories = await db.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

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
          <ProductForm
            categories={categories}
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
              tags: product.tags,
              isFeatured: product.isFeatured,
              membersOnly: product.membersOnly,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
