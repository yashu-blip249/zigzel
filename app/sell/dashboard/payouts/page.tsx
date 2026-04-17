import { requireSeller } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SellerPayoutsPage() {
  const { seller } = await requireSeller();

  const payouts = await db.sellerPayout.findMany({
    where: { sellerId: seller.id },
    orderBy: { createdAt: "desc" },
  });

  const pendingBalance = payouts
    .filter((p) => p.status === "pending")
    .reduce((sum, p) => sum + p.amount, 0);

  const statusVariant = (status: string) => {
    switch (status) {
      case "paid":
        return "default" as const;
      case "pending":
        return "warning" as const;
      case "failed":
        return "destructive" as const;
      default:
        return "outline" as const;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Payouts</h1>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-gray-500">
            Pending Balance
          </CardTitle>
          <DollarSign className="h-4 w-4 text-gray-400" />
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{formatPrice(pendingBalance)}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payout History</CardTitle>
        </CardHeader>
        <CardContent>
          {payouts.length === 0 ? (
            <p className="text-sm text-gray-500">No payouts yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Period</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {payouts.map((payout) => (
                  <tr key={payout.id} className="border-b last:border-0">
                    <td className="py-3">{formatDate(payout.createdAt)}</td>
                    <td className="py-3 text-gray-600">
                      {formatDate(payout.periodStart)} -{" "}
                      {formatDate(payout.periodEnd)}
                    </td>
                    <td className="py-3">
                      <Badge variant={statusVariant(payout.status)}>
                        {payout.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-right">
                      {formatPrice(payout.amount)}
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
