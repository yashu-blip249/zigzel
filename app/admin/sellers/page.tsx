import { db } from "@/lib/db";
import { formatDate, formatPrice, formatNumber } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { SellerStatusFilter } from "./seller-status-filter";

export const dynamic = "force-dynamic";

export default async function AdminSellersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const statusFilter = sp.status ?? "";

  const where: Record<string, unknown> = {};
  if (statusFilter && statusFilter !== "ALL") {
    where.status = statusFilter;
  }

  const sellers = await db.seller.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { email: true } },
      _count: { select: { products: true } },
    },
  });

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
        <h1 className="text-2xl font-bold">Sellers</h1>
        <Link href="/admin/sellers/applications">
          <Button variant="outline">View Applications</Button>
        </Link>
      </div>

      <SellerStatusFilter currentStatus={statusFilter} />

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="p-4 font-medium">Store</th>
                <th className="p-4 font-medium">Email</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-center">Products</th>
                <th className="p-4 font-medium text-right">Revenue</th>
                <th className="p-4 font-medium">Joined</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sellers.map((seller) => (
                <tr key={seller.id} className="border-b last:border-0">
                  <td className="p-4 font-medium">{seller.storeName}</td>
                  <td className="p-4">{seller.user.email}</td>
                  <td className="p-4">
                    <Badge variant={statusVariant(seller.status)}>
                      {seller.status}
                    </Badge>
                  </td>
                  <td className="p-4 text-center">
                    {seller._count.products}
                  </td>
                  <td className="p-4 text-right">
                    {formatPrice(seller.totalRevenue)}
                  </td>
                  <td className="p-4 text-gray-600">
                    {formatDate(seller.createdAt)}
                  </td>
                  <td className="p-4 text-right">
                    <Link href={`/admin/sellers/${seller.id}`}>
                      <Button variant="outline" size="sm">
                        View
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
              {sellers.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-500">
                    No sellers found.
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
