"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Switch } from "@/components/ui/switch";

export function SequenceToggle({
  sequenceId,
  isActive,
}: {
  sequenceId: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [active, setActive] = useState(isActive);
  const [loading, setLoading] = useState(false);

  const handleToggle = async (checked: boolean) => {
    setActive(checked);
    setLoading(true);

    const res = await fetch(`/api/admin/email/sequences/${sequenceId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: checked }),
    });

    if (!res.ok) {
      setActive(!checked);
    }
    setLoading(false);
    router.refresh();
  };

  return (
    <Switch
      checked={active}
      onCheckedChange={handleToggle}
      disabled={loading}
    />
  );
}
