import { db } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CreditCard, TrendingUp, UserMinus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminMembershipsPage() {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [activeMemberships, canceledRecently, allActive] = await Promise.all([
    db.membership.findMany({
      where: { status: "active" },
      orderBy: { currentPeriodEnd: "asc" },
      include: {
        user: { select: { email: true, name: true } },
        plan: { select: { name: true, price: true, interval: true } },
      },
    }),
    db.membership.count({
      where: {
        status: "canceled",
        updatedAt: { gte: thirtyDaysAgo },
      },
    }),
    db.membership.count({ where: { status: "active" } }),
  ]);

  const mrr = activeMemberships.reduce((sum, m) => {
    const monthlyPrice =
      m.plan.interval === "year" ? m.plan.price / 12 : m.plan.price;
    return sum + monthlyPrice;
  }, 0);

  const totalForChurn = allActive + canceledRecently;
  const churnRate =
    totalForChurn > 0
      ? ((canceledRecently / totalForChurn) * 100).toFixed(1)
      : "0.0";

  const statusVariant = (status: string) => {
    switch (status) {
      case "active":
        return "default" as const;
      case "canceled":
        return "destructive" as const;
      case "past_due":
        return "warning" as const;
      default:
        return "secondary" as const;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Memberships</h1>
        <Link href="/admin/memberships/plans">
          <Button variant="outline">Manage Plans</Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Active Subscriptions
            </CardTitle>
            <CreditCard className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{allActive}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Monthly Recurring Revenue
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatPrice(mrr)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Churn Rate (30d)
            </CardTitle>
            <UserMinus className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{churnRate}%</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Memberships</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="p-4 font-medium">User</th>
                <th className="p-4 font-medium">Plan</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Period End</th>
                <th className="p-4 font-medium">Cancel at End</th>
              </tr>
            </thead>
            <tbody>
              {activeMemberships.map((m) => (
                <tr key={m.id} className="border-b last:border-0">
                  <td className="p-4">
                    <p className="font-medium">
                      {m.user.name ?? m.user.email}
                    </p>
                    <p className="text-xs text-gray-500">{m.user.email}</p>
                  </td>
                  <td className="p-4">{m.plan.name}</td>
                  <td className="p-4">
                    <Badge variant={statusVariant(m.status)}>
                      {m.status}
                    </Badge>
                  </td>
                  <td className="p-4 text-gray-600">
                    {formatDate(m.currentPeriodEnd)}
                  </td>
                  <td className="p-4">
                    {m.cancelAtPeriodEnd ? (
                      <Badge variant="warning">Yes</Badge>
                    ) : (
                      <span className="text-gray-400">No</span>
                    )}
                  </td>
                </tr>
              ))}
              {activeMemberships.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500">
                    No active memberships.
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
