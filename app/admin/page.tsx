import { db } from "@/lib/db";
import { formatPrice, formatNumber } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { DollarSign, ShoppingBag, Users, TrendingUp, Eye, ArrowUpRight, Package } from "lucide-react";
import { AdminCharts } from "./admin-charts";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(startOfDay);
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    revenueToday, revenueWeek, revenueMonth,
    ordersCount, newUsersMonth, totalProducts,
    topProducts, revenueSnapshots, activeVisitors,
  ] = await Promise.all([
    db.order.aggregate({ where: { status: "COMPLETED", createdAt: { gte: startOfDay } }, _sum: { totalAmount: true } }),
    db.order.aggregate({ where: { status: "COMPLETED", createdAt: { gte: startOfWeek } }, _sum: { totalAmount: true } }),
    db.order.aggregate({ where: { status: "COMPLETED", createdAt: { gte: startOfMonth } }, _sum: { totalAmount: true } }),
    db.order.count({ where: { createdAt: { gte: startOfMonth } } }),
    db.user.count({ where: { createdAt: { gte: startOfMonth } } }),
    db.product.count({ where: { status: "PUBLISHED" } }),
    db.product.findMany({
      orderBy: { downloadCount: "desc" },
      take: 8,
      select: { id: true, title: true, price: true, downloadCount: true, status: true, category: { select: { name: true } } },
    }),
    db.revenueSnapshot.findMany({
      orderBy: { date: "asc" },
      take: 30,
      where: { date: { gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } },
    }),
    db.pageView.count({ where: { createdAt: { gte: new Date(now.getTime() - 5 * 60 * 1000) } } }),
  ]);

  const revenueChartData = revenueSnapshots.map((s) => ({
    date: s.date.toISOString().slice(0, 10),
    revenue: s.revenue / 100,
  }));
  const ordersChartData = revenueSnapshots.map((s) => ({
    date: s.date.toISOString().slice(0, 10),
    orders: s.orders,
  }));

  const stats = [
    {
      label: "Revenue Today",
      value: formatPrice(revenueToday._sum.totalAmount ?? 0),
      icon: DollarSign,
      color: "bg-emerald-50 text-emerald-600",
      trend: "+12%",
    },
    {
      label: "This Week",
      value: formatPrice(revenueWeek._sum.totalAmount ?? 0),
      icon: TrendingUp,
      color: "bg-blue-50 text-blue-600",
      trend: "+8%",
    },
    {
      label: "This Month",
      value: formatPrice(revenueMonth._sum.totalAmount ?? 0),
      icon: DollarSign,
      color: "bg-amber-50 text-amber-600",
      trend: "+24%",
    },
    {
      label: "Orders",
      value: formatNumber(ordersCount),
      icon: ShoppingBag,
      color: "bg-purple-50 text-purple-600",
    },
    {
      label: "New Users",
      value: formatNumber(newUsersMonth),
      icon: Users,
      color: "bg-pink-50 text-pink-600",
    },
    {
      label: "Products",
      value: formatNumber(totalProducts),
      icon: Package,
      color: "bg-slate-50 text-slate-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Welcome back. Here&apos;s your store overview.</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-100">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <span className="text-sm font-semibold text-emerald-700">{activeVisitors}</span>
          <span className="text-xs text-emerald-600">active now</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="relative overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="h-4.5 w-4.5" />
                </div>
                {stat.trend && (
                  <span className="flex items-center gap-0.5 text-xs font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                    <ArrowUpRight className="h-3 w-3" />
                    {stat.trend}
                  </span>
                )}
              </div>
              <p className="text-2xl font-bold text-slate-900 tracking-tight">{stat.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <AdminCharts revenueData={revenueChartData} ordersData={ordersChartData} />

      {/* Top Products */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Top Products</CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">By download count</p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-1">
            {topProducts.map((product, i) => (
              <div key={product.id} className="flex items-center gap-4 py-3 px-2 rounded-xl hover:bg-slate-50 transition-colors">
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold ${i < 3 ? "bg-amber-50 text-amber-700" : "bg-slate-50 text-slate-500"}`}>
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-slate-900 truncate">{product.title}</p>
                  <p className="text-xs text-slate-400">{product.category.name}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-slate-900">{formatPrice(product.price)}</p>
                  <p className="text-xs text-slate-400">{formatNumber(product.downloadCount)} downloads</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
