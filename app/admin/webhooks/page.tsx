import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { WebhookForm } from "./webhook-form";

export const dynamic = "force-dynamic";

export default async function AdminWebhooksPage() {
  const endpoints = await db.webhookEndpoint.findMany({
    orderBy: { createdAt: "desc" },
  });

  const serialized = endpoints.map((ep) => ({
    id: ep.id,
    url: ep.url,
    events: ep.events,
    isActive: ep.isActive,
    failureCount: ep.failureCount,
    lastCalledAt: ep.lastCalledAt ? formatDate(ep.lastCalledAt) : null,
    createdAt: formatDate(ep.createdAt),
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Webhooks</h1>
      <WebhookForm endpoints={serialized} />
    </div>
  );
}
