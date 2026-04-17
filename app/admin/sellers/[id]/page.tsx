import { db } from "@/lib/db";
import { formatPrice, formatDate, formatNumber } from "@/lib/utils";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { notFound } from "next/navigation";
import { SellerActions } from "./seller-actions";

export const dynamic = "force-dynamic";

export default async function AdminSellerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const seller = await db.seller.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true, createdAt: true } },
      products: {
        take: 10,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          price: true,
          status: true,
          downloadCount: true,
        },
      },
    },
  });

  if (!seller) notFound();

  const statusVariant = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "default" as const;
      case "PENDING":
        return "warning" as const;
      case "SUSPENDED":
        return "destructive" as const;
      case "REJECTED":
        return "secondary" as const;
      default:
        return "outline" as const;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{seller.storeName}</h1>
          <p className="text-sm text-gray-500">{seller.user.email}</p>
        </div>
        <Badge variant={statusVariant(seller.status)}>
          {seller.status}
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatPrice(seller.totalRevenue)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Total Sales
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatNumber(seller.totalSales)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Commission Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {(seller.commissionRate * 100).toFixed(0)}%
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Seller Info</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2 text-sm">
            <div>
              <dt className="text-gray-500">Name</dt>
              <dd className="font-medium">{seller.user.name ?? "-"}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Email</dt>
              <dd className="font-medium">{seller.user.email}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Bio</dt>
              <dd className="font-medium">{seller.bio ?? "-"}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Website</dt>
              <dd className="font-medium">{seller.websiteUrl ?? "-"}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Stripe Connected</dt>
              <dd className="font-medium">
                {seller.stripeOnboardingComplete ? "Yes" : "No"}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Joined</dt>
              <dd className="font-medium">
                {formatDate(seller.createdAt)}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <SellerActions sellerId={seller.id} currentStatus={seller.status} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Products</CardTitle>
        </CardHeader>
        <CardContent>
          {seller.products.length === 0 ? (
            <p className="text-sm text-gray-500">No products yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="pb-3 font-medium">Product</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium text-center">Downloads</th>
                  <th className="pb-3 font-medium text-right">Price</th>
                </tr>
              </thead>
              <tbody>
                {seller.products.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-3">{p.title}</td>
                    <td className="py-3">
                      <Badge
                        variant={
                          p.status === "PUBLISHED" ? "default" : "secondary"
                        }
                      >
                        {p.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-center">
                      {formatNumber(p.downloadCount)}
                    </td>
                    <td className="py-3 text-right">
                      {formatPrice(p.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
