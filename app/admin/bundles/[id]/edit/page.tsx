import { db } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { BundleForm } from "../../bundle-form";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminEditBundlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const bundle = await db.bundle.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: { select: { id: true, title: true, price: true } },
        },
      },
    },
  });

  if (!bundle) notFound();

  const descriptionText =
    typeof bundle.description === "string"
      ? bundle.description
      : JSON.stringify(bundle.description);

  const initialProducts = bundle.items.map((item) => ({
    id: item.product.id,
    title: item.product.title,
    price: item.product.price,
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Edit Bundle</h1>
      <Card>
        <CardHeader>
          <CardTitle>Bundle Details</CardTitle>
        </CardHeader>
        <CardContent>
          <BundleForm
            mode="edit"
            initialData={{
              id: bundle.id,
              title: bundle.title,
              slug: bundle.slug,
              shortDescription: bundle.shortDescription,
              description: descriptionText,
              price: bundle.price,
              compareAtPrice: bundle.compareAtPrice,
              productIds: initialProducts.map((p) => p.id),
            }}
            initialProducts={initialProducts}
          />
        </CardContent>
      </Card>
    </div>
  );
}
