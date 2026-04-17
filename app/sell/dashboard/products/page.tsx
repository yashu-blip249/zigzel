import { requireSeller } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";
import { DeleteProductButton } from "./delete-button";

export const dynamic = "force-dynamic";

export default async function SellerProductsPage() {
  const { seller } = await requireSeller();

  const products = await db.product.findMany({
    where: { sellerId: seller.id },
    orderBy: { createdAt: "desc" },
    include: { category: { select: { name: true } } },
  });

  const statusVariant = (status: string) => {
    switch (status) {
      case "PUBLISHED":
        return "default" as const;
      case "DRAFT":
        return "secondary" as const;
      case "ARCHIVED":
        return "warning" as const;
      default:
        return "outline" as const;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Products</h1>
        <Link href="/sell/dashboard/products/new">
          <Button>
            <Plus className="mr-1 h-4 w-4" />
            New Product
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="p-4 font-medium">Product</th>
                <th className="p-4 font-medium">Category</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Price</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b last:border-0">
                  <td className="p-4 font-medium">{product.title}</td>
                  <td className="p-4 text-gray-600">
                    {product.category.name}
                  </td>
                  <td className="p-4">
                    <Badge variant={statusVariant(product.status)}>
                      {product.status}
                    </Badge>
                  </td>
                  <td className="p-4 text-right">
                    {formatPrice(product.price)}
                  </td>
                  <td className="p-4 text-gray-600">
                    {formatDate(product.createdAt)}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/sell/dashboard/products/${product.id}/edit`}
                      >
                        <Button variant="outline" size="sm">
                          Edit
                        </Button>
                      </Link>
                      <DeleteProductButton productId={product.id} />
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="p-8 text-center text-gray-500"
                  >
                    No products yet. Create your first product to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
