import type { Metadata } from "next";
import { BulkManager } from "./bulk-manager";

export const metadata: Metadata = { title: "Bulk Import & Export" };

export default function BulkPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Bulk Import & Export</h1>
      <BulkManager />
    </div>
  );
}
