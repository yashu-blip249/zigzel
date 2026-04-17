import { db } from "@/lib/db";
import { requireSeller } from "@/lib/auth";
import { formatPrice, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateSellerCouponForm } from "./create-coupon-form";

export const dynamic = "force-dynamic";

export default async function SellerCouponsPage() {
  const { seller } = await requireSeller();

  const coupons = await db.coupon.findMany({
    where: { sellerId: seller.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { usages: true } } },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Coupons</h1>
        <p className="mt-1 text-sm text-slate-500">Create discount codes for your products.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create Coupon</CardTitle>
        </CardHeader>
        <CardContent>
          <CreateSellerCouponForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your Coupons</CardTitle>
        </CardHeader>
        <CardContent>
          {coupons.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No coupons created yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-slate-500">
                    <th className="pb-3 font-medium">Code</th>
                    <th className="pb-3 font-medium">Discount</th>
                    <th className="pb-3 font-medium">Used</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">Expires</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.map((coupon) => (
                    <tr key={coupon.id} className="border-b last:border-0">
                      <td className="py-3 font-mono font-semibold text-slate-900">{coupon.code}</td>
                      <td className="py-3">
                        {coupon.type === "percentage" ? `${coupon.value}%` : formatPrice(coupon.value)}
                      </td>
                      <td className="py-3">{coupon._count.usages}{coupon.maxUses ? `/${coupon.maxUses}` : ""}</td>
                      <td className="py-3">
                        <Badge variant={coupon.isActive ? "default" : "secondary"}>
                          {coupon.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="py-3 text-slate-500">
                        {coupon.expiresAt ? formatDate(coupon.expiresAt) : "Never"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
