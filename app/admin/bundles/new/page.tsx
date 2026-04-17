import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { BundleForm } from "../bundle-form";

export default function AdminNewBundlePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">New Bundle</h1>
      <Card>
        <CardHeader>
          <CardTitle>Bundle Details</CardTitle>
        </CardHeader>
        <CardContent>
          <BundleForm mode="create" />
        </CardContent>
      </Card>
    </div>
  );
}
