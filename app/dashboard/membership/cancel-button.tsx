"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CancelMembershipButton({
  membershipId,
}: {
  membershipId: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleCancel = async () => {
    setLoading(true);
    try {
      await fetch(`/api/membership/${membershipId}/cancel`, {
        method: "POST",
      });
      window.location.reload();
    } catch {
      setLoading(false);
    }
  };

  if (!confirming) {
    return (
      <Button
        variant="destructive"
        onClick={() => setConfirming(true)}
      >
        Cancel Membership
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <p className="text-sm text-gray-600">Are you sure?</p>
      <Button
        variant="destructive"
        size="sm"
        onClick={handleCancel}
        disabled={loading}
      >
        {loading ? "Cancelling..." : "Yes, Cancel"}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setConfirming(false)}
        disabled={loading}
      >
        No, Keep
      </Button>
    </div>
  );
}
