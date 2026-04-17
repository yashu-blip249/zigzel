import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { notFound } from "next/navigation";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function WebhookDeliveryLogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const endpoint = await db.webhookEndpoint.findUnique({
    where: { id },
    include: {
      deliveries: {
        orderBy: { createdAt: "desc" },
        take: 50,
      },
    },
  });

  if (!endpoint) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Webhook Delivery Log</h1>
        <p className="mt-1 font-mono text-sm text-gray-500 break-all">
          {endpoint.url}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={endpoint.isActive ? "default" : "destructive"}>
              {endpoint.isActive ? "Active" : "Inactive"}
            </Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{endpoint.events.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Failures
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{endpoint.failureCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Last Called
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-medium">
              {endpoint.lastCalledAt
                ? formatDate(endpoint.lastCalledAt)
                : "Never"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Subscribed Events</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {endpoint.events.map((event) => (
              <Badge key={event} variant="secondary">
                {event}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Deliveries</CardTitle>
        </CardHeader>
        <CardContent>
          {endpoint.deliveries.length === 0 ? (
            <p className="text-sm text-gray-500">No deliveries yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="pb-3 font-medium">Event</th>
                  <th className="pb-3 font-medium text-center">Status Code</th>
                  <th className="pb-3 font-medium">Result</th>
                  <th className="pb-3 font-medium text-right">Duration</th>
                  <th className="pb-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {endpoint.deliveries.map((delivery) => (
                  <tr key={delivery.id} className="border-b last:border-0">
                    <td className="py-3 font-mono text-xs">
                      {delivery.event}
                    </td>
                    <td className="py-3 text-center">
                      {delivery.statusCode ?? "-"}
                    </td>
                    <td className="py-3">
                      <Badge
                        variant={
                          delivery.success ? "default" : "destructive"
                        }
                      >
                        {delivery.success ? "Success" : "Failed"}
                      </Badge>
                    </td>
                    <td className="py-3 text-right">
                      {delivery.duration != null
                        ? `${delivery.duration}ms`
                        : "-"}
                    </td>
                    <td className="py-3 text-gray-600">
                      {formatDate(delivery.createdAt)}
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
