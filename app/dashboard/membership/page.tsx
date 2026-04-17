import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CancelMembershipButton } from "./cancel-button";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function MembershipPage() {
  const session = await requireAuth();

  const membership = await db.membership.findFirst({
    where: { userId: session.user.id, status: { in: ["active", "trialing"] } },
    include: { plan: true },
    orderBy: { createdAt: "desc" },
  });

  const plans = await db.membershipPlan.findMany({
    where: { isActive: true },
    orderBy: { price: "asc" },
  });

  if (!membership) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Membership</h1>

        <Card>
          <CardContent className="py-8 text-center">
            <p className="mb-4 text-gray-500">
              You don&apos;t have an active membership.
            </p>
          </CardContent>
        </Card>

        <h2 className="text-lg font-semibold">Available Plans</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card key={plan.id}>
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-3xl font-bold">
                  {formatPrice(plan.price)}
                  <span className="text-sm font-normal text-gray-500">
                    /{plan.interval}
                  </span>
                </p>
                <p className="text-sm text-gray-600">{plan.description}</p>
                <ul className="space-y-1">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-2 text-sm text-gray-600"
                    >
                      <span className="text-emerald-600">&#10003;</span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link href={`/api/membership/checkout?planId=${plan.id}`}>
                  <Button className="w-full">Subscribe</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Membership</h1>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Current Plan</CardTitle>
            <Badge>{membership.status}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">Plan</p>
              <p className="font-medium">{membership.plan.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Price</p>
              <p className="font-medium">
                {formatPrice(membership.plan.price)}/{membership.plan.interval}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Current Period</p>
              <p className="font-medium">
                {formatDate(membership.currentPeriodStart)} -{" "}
                {formatDate(membership.currentPeriodEnd)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Next Billing Date</p>
              <p className="font-medium">
                {membership.cancelAtPeriodEnd
                  ? "Cancels at period end"
                  : formatDate(membership.currentPeriodEnd)}
              </p>
            </div>
          </div>

          <ul className="space-y-1">
            {membership.plan.features.map((feature) => (
              <li
                key={feature}
                className="flex items-center gap-2 text-sm text-gray-600"
              >
                <span className="text-emerald-600">&#10003;</span>
                {feature}
              </li>
            ))}
          </ul>

          {!membership.cancelAtPeriodEnd && (
            <CancelMembershipButton membershipId={membership.id} />
          )}

          {membership.cancelAtPeriodEnd && (
            <p className="text-sm text-amber-600">
              Your membership will end on{" "}
              {formatDate(membership.currentPeriodEnd)}.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
