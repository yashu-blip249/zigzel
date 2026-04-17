"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function SellerActions({
  sellerId,
  currentStatus,
}: {
  sellerId: string;
  currentStatus: string;
}) {
  const [loading, setLoading] = useState(false);

  const updateStatus = async (status: string) => {
    setLoading(true);
    await fetch(`/api/admin/sellers/${sellerId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    window.location.reload();
  };

  return (
    <div className="flex gap-3">
      {currentStatus !== "APPROVED" && (
        <Button onClick={() => updateStatus("APPROVED")} disabled={loading}>
          Approve
        </Button>
      )}
      {currentStatus !== "REJECTED" && currentStatus !== "APPROVED" && (
        <Button
          variant="destructive"
          onClick={() => updateStatus("REJECTED")}
          disabled={loading}
        >
          Reject
        </Button>
      )}
      {currentStatus === "APPROVED" && (
        <Button
          variant="destructive"
          onClick={() => updateStatus("SUSPENDED")}
          disabled={loading}
        >
          Suspend
        </Button>
      )}
      {currentStatus === "SUSPENDED" && (
        <Button onClick={() => updateStatus("APPROVED")} disabled={loading}>
          Unsuspend
        </Button>
      )}
    </div>
  );
}
