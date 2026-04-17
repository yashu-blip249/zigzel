"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function PayoutActions({
  conversionId,
}: {
  conversionId: string;
}) {
  const [loading, setLoading] = useState(false);

  const handleAction = async (action: "approve" | "paid") => {
    setLoading(true);
    await fetch(`/api/admin/affiliates/payouts/${conversionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    window.location.reload();
  };

  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        size="sm"
        variant="outline"
        onClick={() => handleAction("approve")}
        disabled={loading}
      >
        Approve
      </Button>
      <Button
        size="sm"
        onClick={() => handleAction("paid")}
        disabled={loading}
      >
        Mark Paid
      </Button>
    </div>
  );
}
