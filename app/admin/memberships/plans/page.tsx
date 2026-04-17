import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlansManager } from "./plans-manager";

export const dynamic = "force-dynamic";

export default async function AdminMembershipPlansPage() {
  const plans = await db.membershipPlan.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      _count: { select: { memberships: true } },
    },
  });

  const data = plans.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: p.price,
    interval: p.interval,
    features: p.features,
    isActive: p.isActive,
    stripePriceId: p.stripePriceId,
    stripeProductId: p.stripeProductId,
    subscriberCount: p._count.memberships,
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Membership Plans</h1>
      <Card>
        <CardHeader>
          <CardTitle>Manage Plans</CardTitle>
        </CardHeader>
        <CardContent>
          <PlansManager plans={data} />
        </CardContent>
      </Card>
    </div>
  );
}
