import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice, formatNumber } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { MousePointerClick, TrendingUp, DollarSign, Clock } from "lucide-react";
import { CopyLinkButton } from "./copy-link-button";
import { AffiliateChart } from "./affiliate-chart";

export const dynamic = "force-dynamic";

export default async function AffiliatePage() {
  const session = await requireAuth();

  const affiliate = await db.affiliate.findUnique({
    where: { userId: session.user.id },
    include: {
      conversions: {
        orderBy: { createdAt: "desc" },
        take: 30,
      },
    },
  });

  if (!affiliate) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Affiliate Dashboard</h1>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">
              You are not enrolled in the affiliate program yet.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const affiliateLink = `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/?ref=${affiliate.code}`;

  const chartData = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    const dateStr = date.toISOString().slice(0, 10);
    const conversions = affiliate.conversions.filter(
      (c) => c.createdAt.toISOString().slice(0, 10) === dateStr
    ).length;
    return { date: dateStr, conversions };
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Affiliate Dashboard</h1>

      <Card>
        <CardHeader>
          <CardTitle>Your Affiliate Link</CardTitle>
        </CardHeader>
        <CardContent>
          <CopyLinkButton link={affiliateLink} />
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Clicks
            </CardTitle>
            <MousePointerClick className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatNumber(affiliate.totalClicks)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Conversions
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatNumber(affiliate.totalConversions)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Total Earnings
            </CardTitle>
            <DollarSign className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatPrice(affiliate.totalEarnings)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Pending Payout
            </CardTitle>
            <Clock className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatPrice(affiliate.pendingPayout)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Conversions (Last 30 Days)</CardTitle>
        </CardHeader>
        <CardContent>
          <AffiliateChart data={chartData} />
        </CardContent>
      </Card>
    </div>
  );
}
