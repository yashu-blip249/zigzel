"use client";

import { useRouter } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const statuses = ["ALL", "PENDING", "COMPLETED", "REFUNDED"];

export function OrdersFilter({ currentStatus }: { currentStatus: string }) {
  const router = useRouter();

  const handleChange = (value: string) => {
    const params = new URLSearchParams();
    if (value !== "ALL") params.set("status", value);
    router.push(`/admin/orders?${params.toString()}`);
  };

  return (
    <Tabs value={currentStatus} onValueChange={handleChange}>
      <TabsList>
        {statuses.map((s) => (
          <TabsTrigger key={s} value={s}>
            {s}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
