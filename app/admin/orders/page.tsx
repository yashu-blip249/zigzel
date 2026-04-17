import { db } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { OrdersFilter } from "./orders-filter";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const statusFilter = sp.status ?? "ALL";

  const where: Record<string, unknown> = {};
  if (statusFilter && statusFilter !== "ALL") {
    where.status = statusFilter;
  }

  const orders = await db.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      user: { select: { email: true } },
      items: true,
    },
  });

  const statusVariant = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "default" as const;
      case "PENDING":
        return "warning" as const;
      case "REFUNDED":
        return "secondary" as const;
      case "DISPUTED":
        return "destructive" as const;
      default:
        return "outline" as const;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Orders</h1>

      <OrdersFilter currentStatus={statusFilter} />

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="p-4 font-medium">Order ID</th>
                <th className="p-4 font-medium">Customer</th>
                <th className="p-4 font-medium text-center">Items</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Total</th>
                <th className="p-4 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b last:border-0">
                  <td className="p-4 font-mono text-xs">
                    {order.id.slice(0, 8)}...
                  </td>
                  <td className="p-4">{order.user.email}</td>
                  <td className="p-4 text-center">{order.items.length}</td>
                  <td className="p-4">
                    <Badge variant={statusVariant(order.status)}>
                      {order.status}
                    </Badge>
                  </td>
                  <td className="p-4 text-right">
                    {formatPrice(order.totalAmount)}
                  </td>
                  <td className="p-4 text-gray-600">
                    {formatDate(order.createdAt)}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">
                    No orders found.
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
