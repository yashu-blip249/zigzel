import { db } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PayoutActions } from "./payout-actions";

export const dynamic = "force-dynamic";

export default async function AdminAffiliatePayoutsPage() {
  const pendingConversions = await db.affiliateConversion.findMany({
    where: { status: "pending" },
    orderBy: { createdAt: "desc" },
    include: {
      affiliate: {
        include: { user: { select: { name: true, email: true } } },
      },
      order: { select: { id: true, totalAmount: true } },
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Affiliate Payouts</h1>

      <Card>
        <CardHeader>
          <CardTitle>
            Pending Payouts ({pendingConversions.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingConversions.length === 0 ? (
            <p className="text-sm text-gray-500">No pending payouts.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="pb-3 font-medium">Affiliate</th>
                  <th className="pb-3 font-medium">Order</th>
                  <th className="pb-3 font-medium text-right">Commission</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingConversions.map((conv) => (
                  <tr key={conv.id} className="border-b last:border-0">
                    <td className="py-3">
                      {conv.affiliate.user.name ??
                        conv.affiliate.user.email}
                    </td>
                    <td className="py-3 font-mono text-xs">
                      {conv.order.id.slice(0, 8)}
                    </td>
                    <td className="py-3 text-right">
                      {formatPrice(conv.commission)}
                    </td>
                    <td className="py-3 text-gray-600">
                      {formatDate(conv.createdAt)}
                    </td>
                    <td className="py-3">
                      <Badge variant="warning">{conv.status}</Badge>
                    </td>
                    <td className="py-3 text-right">
                      <PayoutActions conversionId={conv.id} />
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
