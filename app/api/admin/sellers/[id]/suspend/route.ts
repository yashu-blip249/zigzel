import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const suspendSchema = z.object({
  reason: z.string().max(1000).optional(),
});

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    await request.json().then((b) => suspendSchema.safeParse(b)).catch(() => null);

    const seller = await db.seller.findUnique({ where: { id } });
    if (!seller) {
      return Response.json({ error: "Seller not found" }, { status: 404 });
    }

    const updated = await db.seller.update({
      where: { id },
      data: { status: "SUSPENDED" },
    });

    return Response.json({ seller: updated });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "Forbidden") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Seller suspend error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
