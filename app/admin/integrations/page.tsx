import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "./copy-button";

export const dynamic = "force-dynamic";

function maskApiKey(key: string): string {
  if (key.length <= 8) return "****";
  return key.slice(0, 4) + "****" + key.slice(-4);
}

export default async function AdminIntegrationsPage() {
  const ownerApiKey = process.env.OWNER_API_KEY || "";
  const webhookEndpoints = await db.webhookEndpoint.findMany({
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Integrations</h1>

      {/* API Key */}
      <Card>
        <CardHeader>
          <CardTitle>Owner API Key</CardTitle>
          <CardDescription>
            Use this key to authenticate requests to the Zivowan API.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {ownerApiKey ? (
            <div className="flex items-center gap-3">
              <code className="rounded-lg bg-gray-100 px-4 py-2 font-mono text-sm">
                {maskApiKey(ownerApiKey)}
              </code>
              <CopyButton text={ownerApiKey} />
            </div>
          ) : (
            <p className="text-sm text-gray-500">
              No API key configured. Set the <code>OWNER_API_KEY</code>{" "}
              environment variable.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Zapier */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Zapier</CardTitle>
              <CardDescription>
                Connect Zivowan to 5,000+ apps with Zapier.
              </CardDescription>
            </div>
            <Badge variant="default">Available</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border p-4 space-y-3">
            <h4 className="font-medium text-gray-900">Setup Instructions</h4>
            <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
              <li>
                Create a new Zap in your Zapier dashboard.
              </li>
              <li>
                Choose &quot;Webhooks by Zapier&quot; as the trigger app and
                select &quot;Catch Hook&quot;.
              </li>
              <li>
                Copy the Zapier webhook URL and add it as a Webhook Endpoint in
                Zivowan under{" "}
                <a
                  href="/admin/webhooks"
                  className="text-emerald-700 hover:underline"
                >
                  Webhooks settings
                </a>
                .
              </li>
              <li>
                Select the events you want to trigger the Zap (e.g.,
                order.created, product.created).
              </li>
              <li>
                Configure the action in Zapier (send email, update spreadsheet,
                etc.).
              </li>
            </ol>
          </div>
          <div className="text-sm text-gray-500">
            Webhook endpoints configured:{" "}
            <span className="font-medium text-gray-900">
              {webhookEndpoints.length}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Make */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Make (Integromat)</CardTitle>
              <CardDescription>
                Build complex integrations with Make scenarios.
              </CardDescription>
            </div>
            <Badge variant="default">Available</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border p-4 space-y-3">
            <h4 className="font-medium text-gray-900">Setup Instructions</h4>
            <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
              <li>
                Create a new Scenario in your Make dashboard.
              </li>
              <li>
                Add a &quot;Webhooks&quot; module and choose &quot;Custom
                webhook&quot;.
              </li>
              <li>
                Copy the Make webhook URL and add it as a Webhook Endpoint in
                Zivowan under{" "}
                <a
                  href="/admin/webhooks"
                  className="text-emerald-700 hover:underline"
                >
                  Webhooks settings
                </a>
                .
              </li>
              <li>
                Select the events you want to listen for.
              </li>
              <li>
                Add subsequent modules in Make to process the data (e.g., Google
                Sheets, Slack, email).
              </li>
            </ol>
          </div>
        </CardContent>
      </Card>

      {/* Configured Webhooks */}
      <Card>
        <CardHeader>
          <CardTitle>Configured Webhook Endpoints</CardTitle>
        </CardHeader>
        <CardContent>
          {webhookEndpoints.length === 0 ? (
            <p className="text-sm text-gray-500">
              No webhook endpoints configured.{" "}
              <a
                href="/admin/webhooks"
                className="text-emerald-700 hover:underline"
              >
                Add one
              </a>
              .
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="pb-3 font-medium">URL</th>
                  <th className="pb-3 font-medium text-center">Events</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Created</th>
                </tr>
              </thead>
              <tbody>
                {webhookEndpoints.map((ep) => (
                  <tr key={ep.id} className="border-b last:border-0">
                    <td className="py-3">
                      <a
                        href={`/admin/webhooks/${ep.id}`}
                        className="font-mono text-xs text-emerald-900 hover:underline break-all"
                      >
                        {ep.url}
                      </a>
                    </td>
                    <td className="py-3 text-center">{ep.events.length}</td>
                    <td className="py-3">
                      <Badge
                        variant={ep.isActive ? "default" : "destructive"}
                      >
                        {ep.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="py-3 text-gray-600">
                      {formatDate(ep.createdAt)}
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
