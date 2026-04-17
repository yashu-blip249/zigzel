"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RotateCw } from "lucide-react";

export function RetryButton({ deliveryId }: { deliveryId: string }) {
  const [loading, setLoading] = useState(false);

  const handleRetry = async () => {
    setLoading(true);
    await fetch(`/api/admin/webhooks/deliveries/${deliveryId}/retry`, {
      method: "POST",
    });
    window.location.reload();
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleRetry}
      disabled={loading}
    >
      <RotateCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
    </Button>
  );
}
