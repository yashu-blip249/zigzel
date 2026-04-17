"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function ApplicationActions({
  applicationId,
}: {
  applicationId: string;
}) {
  const [loading, setLoading] = useState(false);

  const handleAction = async (action: "approve" | "reject") => {
    setLoading(true);
    await fetch(`/api/admin/sellers/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    window.location.reload();
  };

  return (
    <div className="flex gap-3">
      <Button
        onClick={() => handleAction("approve")}
        disabled={loading}
      >
        Approve
      </Button>
      <Button
        variant="destructive"
        onClick={() => handleAction("reject")}
        disabled={loading}
      >
        Reject
      </Button>
    </div>
  );
}
