import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminCampaignsPage() {
  const campaigns = await db.emailCampaign.findMany({
    orderBy: { createdAt: "desc" },
  });

  const statusVariant = (status: string) => {
    switch (status) {
      case "sent":
        return "default" as const;
      case "draft":
        return "secondary" as const;
      case "sending":
        return "warning" as const;
      default:
        return "outline" as const;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Email Campaigns</h1>
        <Link href="/admin/email/campaigns/new">
          <Button>
            <Plus className="mr-1 h-4 w-4" />
            New Campaign
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="p-4 font-medium">Subject</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-center">Sent</th>
                <th className="p-4 font-medium text-center">Opens</th>
                <th className="p-4 font-medium text-center">Clicks</th>
                <th className="p-4 font-medium text-center">Open Rate</th>
                <th className="p-4 font-medium text-center">Click Rate</th>
                <th className="p-4 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((campaign) => {
                const openRate =
                  campaign.sentCount > 0
                    ? (
                        (campaign.openCount / campaign.sentCount) *
                        100
                      ).toFixed(1)
                    : "0.0";
                const clickRate =
                  campaign.sentCount > 0
                    ? (
                        (campaign.clickCount / campaign.sentCount) *
                        100
                      ).toFixed(1)
                    : "0.0";

                return (
                  <tr key={campaign.id} className="border-b last:border-0">
                    <td className="p-4 font-medium">{campaign.subject}</td>
                    <td className="p-4">
                      <Badge variant={statusVariant(campaign.status)}>
                        {campaign.status}
                      </Badge>
                    </td>
                    <td className="p-4 text-center">{campaign.sentCount}</td>
                    <td className="p-4 text-center">{campaign.openCount}</td>
                    <td className="p-4 text-center">{campaign.clickCount}</td>
                    <td className="p-4 text-center">{openRate}%</td>
                    <td className="p-4 text-center">{clickRate}%</td>
                    <td className="p-4 text-gray-600">
                      {campaign.sentAt
                        ? formatDate(campaign.sentAt)
                        : formatDate(campaign.createdAt)}
                    </td>
                  </tr>
                );
              })}
              {campaigns.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-500">
                    No campaigns yet.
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
