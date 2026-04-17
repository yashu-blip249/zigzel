import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice, formatDate, formatNumber } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CopyLinkButton } from "../affiliate/copy-link-button";

export const dynamic = "force-dynamic";

export default async function ReferralsPage() {
  const session = await requireAuth();

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { referralCode: true },
  });

  const [referrals, credits] = await Promise.all([
    db.referral.findMany({
      where: { referrerId: session.user.id },
      orderBy: { createdAt: "desc" },
      include: {
        referred: { select: { name: true, email: true, createdAt: true } },
      },
    }),
    db.storeCredit.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const creditBalance = credits.reduce((sum, c) => {
    if (!c.usedAt) return sum + c.amount;
    return sum;
  }, 0);

  const totalEarned = credits.reduce((sum, c) => sum + c.amount, 0);

  const referralLink = `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/?ref=${user?.referralCode ?? ""}`;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Referrals</h1>

      <Card>
        <CardHeader>
          <CardTitle>Your Referral Link</CardTitle>
        </CardHeader>
        <CardContent>
          <CopyLinkButton link={referralLink} />
          <p className="mt-2 text-xs text-gray-500">
            Share this link with friends. You both earn store credit when they
            sign up and make a purchase.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Total Referrals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatNumber(referrals.length)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Credits Earned
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatPrice(totalEarned)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Credit Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatPrice(creditBalance)}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Referred Users</CardTitle>
        </CardHeader>
        <CardContent>
          {referrals.length === 0 ? (
            <p className="text-sm text-gray-500">
              No referrals yet. Share your link to get started.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="pb-3 font-medium">User</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Credit</th>
                </tr>
              </thead>
              <tbody>
                {referrals.map((ref) => (
                  <tr key={ref.id} className="border-b last:border-0">
                    <td className="py-3">
                      {ref.referred?.name ?? ref.referred?.email ?? "Pending"}
                    </td>
                    <td className="py-3">{formatDate(ref.createdAt)}</td>
                    <td className="py-3">
                      <Badge
                        variant={
                          ref.status === "converted" ? "default" : "warning"
                        }
                      >
                        {ref.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-right">
                      {formatPrice(ref.credit)}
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
