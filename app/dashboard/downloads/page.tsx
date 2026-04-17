import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DownloadsPage() {
  const session = await requireAuth();

  const tokens = await db.downloadToken.findMany({
    where: { order: { userId: session.user.id } },
    orderBy: { createdAt: "desc" },
    include: { order: { select: { id: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My Downloads</h1>

      <Card>
        <CardHeader>
          <CardTitle>Download Tokens</CardTitle>
        </CardHeader>
        <CardContent>
          {tokens.length === 0 ? (
            <p className="text-sm text-gray-500">No downloads available yet.</p>
          ) : (
            <div className="space-y-3">
              {tokens.map((token) => {
                const expired = new Date(token.expiresAt) < new Date();
                const exhausted = token.downloadCount >= token.maxDownloads;
                const canDownload = !expired && !exhausted;

                return (
                  <div
                    key={token.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium">
                        Product: {token.productId.slice(0, 8)}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span>
                          {token.downloadCount}/{token.maxDownloads} downloads
                          used
                        </span>
                        <span>Expires: {formatDate(token.expiresAt)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {expired && (
                        <Badge variant="destructive">Expired</Badge>
                      )}
                      {exhausted && !expired && (
                        <Badge variant="secondary">Limit Reached</Badge>
                      )}
                      {canDownload && (
                        <a href={`/api/download/${token.token}`}>
                          <Button size="sm">
                            <Download className="mr-1 h-3 w-3" />
                            Download
                          </Button>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
