import { requireSeller } from "@/lib/auth";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SellerSettingsForm } from "./seller-settings-form";

export default async function SellerSettingsPage() {
  const { seller } = await requireSeller();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Store Settings</h1>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Stripe Connect</CardTitle>
            <Badge
              variant={
                seller.stripeOnboardingComplete ? "default" : "warning"
              }
            >
              {seller.stripeOnboardingComplete ? "Connected" : "Incomplete"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {seller.stripeOnboardingComplete ? (
            <p className="text-sm text-gray-600">
              Your Stripe account is connected and ready to receive payouts.
            </p>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-gray-600">
                Complete your Stripe onboarding to receive payouts.
              </p>
              <a
                href="/api/seller/stripe/onboard"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-emerald-900 px-4 text-sm font-medium text-white hover:bg-emerald-800"
              >
                Complete Onboarding
              </a>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Store Information</CardTitle>
        </CardHeader>
        <CardContent>
          <SellerSettingsForm
            initialData={{
              storeName: seller.storeName,
              bio: seller.bio ?? "",
              websiteUrl: seller.websiteUrl ?? "",
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
