import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Download, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireAuth();

  const order = await db.order.findUnique({
    where: { id, userId: session.user.id },
    include: {
      items: { include: { product: true, bundle: true } },
      downloadTokens: true,
    },
  });

  if (!order) notFound();

  const statusVariant = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "default" as const;
      case "PENDING":
        return "warning" as const;
      case "REFUNDED":
        return "secondary" as const;
      case "DISPUTED":
        return "destructive" as const;
      default:
        return "outline" as const;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/orders">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Order Details</h1>
          <p className="text-sm text-gray-500">
            Order #{order.id.slice(0, 8)} &middot; {formatDate(order.createdAt)}
          </p>
        </div>
        <Badge variant={statusVariant(order.status)} className="ml-auto">
          {order.status}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Items</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="pb-3 font-medium">Product</th>
                <th className="pb-3 font-medium text-center">Qty</th>
                <th className="pb-3 font-medium text-right">Price</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id} className="border-b last:border-0">
                  <td className="py-3">{item.title}</td>
                  <td className="py-3 text-center">{item.quantity}</td>
                  <td className="py-3 text-right">{formatPrice(item.price)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={2} className="pt-4 text-right font-medium">
                  Total
                </td>
                <td className="pt-4 text-right font-bold">
                  {formatPrice(order.totalAmount)}
                </td>
              </tr>
            </tfoot>
          </table>
        </CardContent>
      </Card>

      {order.status === "COMPLETED" && order.downloadTokens.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Downloads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {order.downloadTokens.map((token) => {
                const expired = new Date(token.expiresAt) < new Date();
                const exhausted = token.downloadCount >= token.maxDownloads;
                const canDownload = !expired && !exhausted;

                return (
                  <div
                    key={token.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        Product: {token.productId.slice(0, 8)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {token.downloadCount}/{token.maxDownloads} downloads
                        &middot; Expires {formatDate(token.expiresAt)}
                      </p>
                    </div>
                    {canDownload ? (
                      <a href={`/api/download/${token.token}`}>
                        <Button size="sm">
                          <Download className="mr-1 h-3 w-3" />
                          Download
                        </Button>
                      </a>
                    ) : (
                      <Badge variant="secondary">
                        {expired ? "Expired" : "Limit reached"}
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
