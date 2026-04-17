import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SubscribersFilter } from "./subscribers-filter";
import { ExportCsvButton } from "./export-csv-button";

export const dynamic = "force-dynamic";

export default async function AdminSubscribersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string }>;
}) {
  const sp = await searchParams;
  const search = sp.search ?? "";
  const statusFilter = sp.status ?? "";

  const where: Record<string, unknown> = {};
  if (search) {
    where.email = { contains: search, mode: "insensitive" };
  }
  if (statusFilter && statusFilter !== "ALL") {
    where.status = statusFilter;
  }

  const subscribers = await db.emailSubscriber.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const totalCount = await db.emailSubscriber.count();

  const statusVariant = (status: string) => {
    switch (status) {
      case "confirmed":
      case "subscribed":
        return "default" as const;
      case "pending":
        return "warning" as const;
      case "unsubscribed":
        return "secondary" as const;
      default:
        return "outline" as const;
    }
  };

  const csvData = subscribers.map((s) => ({
    email: s.email,
    name: s.name ?? "",
    status: s.status,
    source: s.source ?? "",
    confirmedAt: s.confirmedAt ? new Date(s.confirmedAt).toISOString() : "",
    subscribedAt: new Date(s.createdAt).toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Subscribers</h1>
          <p className="text-sm text-gray-500">
            {totalCount} total subscribers
          </p>
        </div>
        <ExportCsvButton data={JSON.stringify(csvData)} />
      </div>

      <SubscribersFilter currentSearch={search} currentStatus={statusFilter} />

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="p-4 font-medium">Email</th>
                <th className="p-4 font-medium">Name</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Source</th>
                <th className="p-4 font-medium">Confirmed</th>
                <th className="p-4 font-medium">Subscribed</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map((sub) => (
                <tr key={sub.id} className="border-b last:border-0">
                  <td className="p-4">{sub.email}</td>
                  <td className="p-4">{sub.name ?? "-"}</td>
                  <td className="p-4">
                    <Badge variant={statusVariant(sub.status)}>
                      {sub.status}
                    </Badge>
                  </td>
                  <td className="p-4 text-gray-600">{sub.source ?? "-"}</td>
                  <td className="p-4 text-gray-600">
                    {sub.confirmedAt ? formatDate(sub.confirmedAt) : "-"}
                  </td>
                  <td className="p-4 text-gray-600">
                    {formatDate(sub.createdAt)}
                  </td>
                </tr>
              ))}
              {subscribers.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">
                    No subscribers found.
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
