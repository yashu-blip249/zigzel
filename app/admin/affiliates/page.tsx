import { db } from "@/lib/db";
import { formatPrice, formatNumber } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminAffiliatesPage() {
  const affiliates = await db.affiliate.findMany({
    orderBy: { totalEarnings: "desc" },
    include: {
      user: { select: { name: true, email: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Affiliates</h1>
        <Link href="/admin/affiliates/payouts">
          <Button variant="outline">Manage Payouts</Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="p-4 font-medium">Affiliate</th>
                <th className="p-4 font-medium">Code</th>
                <th className="p-4 font-medium text-center">Clicks</th>
                <th className="p-4 font-medium text-center">Conversions</th>
                <th className="p-4 font-medium text-center">Conv. Rate</th>
                <th className="p-4 font-medium text-right">Earnings</th>
                <th className="p-4 font-medium text-right">Pending</th>
                <th className="p-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {affiliates.map((aff) => {
                const convRate =
                  aff.totalClicks > 0
                    ? (
                        (aff.totalConversions / aff.totalClicks) *
                        100
                      ).toFixed(1)
                    : "0.0";
                return (
                  <tr key={aff.id} className="border-b last:border-0">
                    <td className="p-4">
                      <p className="font-medium">
                        {aff.user.name ?? aff.user.email}
                      </p>
                      <p className="text-xs text-gray-500">
                        {aff.user.email}
                      </p>
                    </td>
                    <td className="p-4 font-mono text-xs">{aff.code}</td>
                    <td className="p-4 text-center">
                      {formatNumber(aff.totalClicks)}
                    </td>
                    <td className="p-4 text-center">
                      {formatNumber(aff.totalConversions)}
                    </td>
                    <td className="p-4 text-center">{convRate}%</td>
                    <td className="p-4 text-right">
                      {formatPrice(aff.totalEarnings)}
                    </td>
                    <td className="p-4 text-right">
                      {formatPrice(aff.pendingPayout)}
                    </td>
                    <td className="p-4">
                      <Badge
                        variant={
                          aff.status === "active" ? "default" : "secondary"
                        }
                      >
                        {aff.status}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
              {affiliates.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-500">
                    No affiliates found.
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
