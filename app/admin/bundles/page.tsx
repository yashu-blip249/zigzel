import { db } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";
import { DeleteBundleButton } from "./delete-bundle-button";

export const dynamic = "force-dynamic";

export default async function AdminBundlesPage() {
  const bundles = await db.bundle.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { items: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Bundles</h1>
        <Link href="/admin/bundles/new">
          <Button>
            <Plus className="mr-1 h-4 w-4" />
            New Bundle
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="p-4 font-medium">Title</th>
                <th className="p-4 font-medium text-center">Items</th>
                <th className="p-4 font-medium text-right">Price</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bundles.map((bundle) => (
                <tr key={bundle.id} className="border-b last:border-0">
                  <td className="p-4 font-medium">{bundle.title}</td>
                  <td className="p-4 text-center">{bundle._count.items}</td>
                  <td className="p-4 text-right">
                    {formatPrice(bundle.price)}
                  </td>
                  <td className="p-4">
                    <Badge
                      variant={bundle.isPublished ? "default" : "secondary"}
                    >
                      {bundle.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </td>
                  <td className="p-4 text-gray-600">
                    {formatDate(bundle.createdAt)}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link href={`/admin/bundles/${bundle.id}/edit`}>
                        <Button variant="outline" size="sm">
                          Edit
                        </Button>
                      </Link>
                      <DeleteBundleButton bundleId={bundle.id} />
                    </div>
                  </td>
                </tr>
              ))}
              {bundles.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">
                    No bundles found.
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
