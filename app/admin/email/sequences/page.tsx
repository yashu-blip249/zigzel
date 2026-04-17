import { db } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SequenceToggle } from "./sequence-toggle";

export const dynamic = "force-dynamic";

export default async function AdminSequencesPage() {
  const sequences = await db.emailSequence.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      steps: {
        orderBy: { delayDays: "asc" },
        select: { id: true, delayDays: true, subject: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Email Sequences</h1>

      {sequences.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center text-gray-500">
            No sequences configured yet.
          </CardContent>
        </Card>
      )}

      {sequences.map((seq) => (
        <Card key={seq.id}>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="space-y-1">
              <CardTitle>{seq.name}</CardTitle>
              <div className="flex items-center gap-3 text-sm text-gray-500">
                <span>Trigger: {seq.trigger}</span>
                <Badge variant={seq.isActive ? "default" : "secondary"}>
                  {seq.isActive ? "Active" : "Inactive"}
                </Badge>
                <span>
                  {seq.steps.length} step{seq.steps.length !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
            <SequenceToggle sequenceId={seq.id} isActive={seq.isActive} />
          </CardHeader>
          {seq.steps.length > 0 && (
            <CardContent>
              <div className="space-y-2">
                {seq.steps.map((step, index) => (
                  <div
                    key={step.id}
                    className="flex items-center gap-4 rounded-lg border p-3 text-sm"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-xs font-medium">
                      {index + 1}
                    </span>
                    <span className="text-gray-500">Day {step.delayDays}</span>
                    <span className="font-medium">{step.subject}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );
}
