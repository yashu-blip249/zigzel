import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CampaignForm } from "./campaign-form";

export default function NewCampaignPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">New Campaign</h1>
      <Card>
        <CardHeader>
          <CardTitle>Campaign Builder</CardTitle>
        </CardHeader>
        <CardContent>
          <CampaignForm />
        </CardContent>
      </Card>
    </div>
  );
}
