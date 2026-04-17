import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { DeleteReviewButton } from "./delete-review-button";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await db.review.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      product: { select: { title: true } },
      user: { select: { name: true, email: true } },
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Reviews</h1>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="p-4 font-medium">Product</th>
                <th className="p-4 font-medium">User</th>
                <th className="p-4 font-medium text-center">Rating</th>
                <th className="p-4 font-medium">Comment</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((review) => (
                <tr key={review.id} className="border-b last:border-0">
                  <td className="p-4 font-medium">
                    {review.product.title}
                  </td>
                  <td className="p-4">
                    {review.user.name ?? review.user.email}
                  </td>
                  <td className="p-4 text-center">
                    <span className="inline-flex items-center gap-1">
                      {"*".repeat(review.rating)}
                      <span className="text-gray-400">
                        {"*".repeat(5 - review.rating)}
                      </span>
                    </span>
                  </td>
                  <td className="max-w-xs truncate p-4 text-gray-600">
                    {review.body ?? "-"}
                  </td>
                  <td className="p-4 text-gray-600">
                    {formatDate(review.createdAt)}
                  </td>
                  <td className="p-4 text-right">
                    <DeleteReviewButton reviewId={review.id} />
                  </td>
                </tr>
              ))}
              {reviews.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">
                    No reviews found.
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
