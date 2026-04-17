"use client";

import { useRouter } from "next/navigation";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";

export function SellerStatusFilter({
  currentStatus,
}: {
  currentStatus: string;
}) {
  const router = useRouter();

  const handleChange = (value: string) => {
    if (value === "ALL") {
      router.push("/admin/sellers");
    } else {
      router.push(`/admin/sellers?status=${value}`);
    }
  };

  return (
    <div className="flex gap-3">
      <Select
        value={currentStatus || "ALL"}
        onValueChange={handleChange}
      >
        <SelectTrigger className="w-48">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All Status</SelectItem>
          <SelectItem value="PENDING">Pending</SelectItem>
          <SelectItem value="APPROVED">Approved</SelectItem>
          <SelectItem value="SUSPENDED">Suspended</SelectItem>
          <SelectItem value="REJECTED">Rejected</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
