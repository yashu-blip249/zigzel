import { requireSeller } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice, formatNumber } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { DollarSign, ShoppingBag, Package, TrendingUp } from "lucide-react";
import { SellerRevenueChart } from "./revenue-chart";

export const dynamic = "force-dynamic";

export default async function SellerDashboardPage() {
  const { seller } = await requireSeller();

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [monthlyOrders, totalProducts, topProducts] = await Promise.all([
    db.orderItem.findMany({
      where: {
        product: { sellerId: seller.id },
        order: { status: "COMPLETED", createdAt: { gte: startOfMonth } },
      },
      include: { order: { select: { createdAt: true } } },
    }),
    db.product.count({ where: { sellerId: seller.id } }),
    db.product.findMany({
      where: { sellerId: seller.id },
      orderBy: { downloadCount: "desc" },
      take: 5,
      select: {
        id: true,
        title: true,
        price: true,
        downloadCount: true,
        status: true,
      },
    }),
  ]);

  const revenueThisMonth = monthlyOrders.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const chartData = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    const dateStr = date.toISOString().slice(0, 10);
    const dayRevenue = monthlyOrders
      .filter((item) => item.order.createdAt.toISOString().slice(0, 10) === dateStr)
      .reduce((sum, item) => sum + item.price * item.quantity, 0);
    return { date: dateStr, revenue: dayRevenue / 100 };
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Seller Overview</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Revenue This Month
            </CardTitle>
            <DollarSign className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatPrice(revenueThisMonth)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Total Sales
            </CardTitle>
            <ShoppingBag className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatNumber(seller.totalSales)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Total Revenue
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatPrice(seller.totalRevenue)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Products
            </CardTitle>
            <Package className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatNumber(totalProducts)}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Revenue (Last 30 Days)</CardTitle>
        </CardHeader>
        <CardContent>
          <SellerRevenueChart data={chartData} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Top Products by Downloads</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="pb-3 font-medium">Product</th>
                <th className="pb-3 font-medium text-center">Downloads</th>
                <th className="pb-3 font-medium text-right">Price</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((product) => (
                <tr key={product.id} className="border-b last:border-0">
                  <td className="py-3">{product.title}</td>
                  <td className="py-3 text-center">
                    {formatNumber(product.downloadCount)}
                  </td>
                  <td className="py-3 text-right">
                    {formatPrice(product.price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
