import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const rejectSchema = z.object({
  reason: z.string().max(1000).optional(),
});

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const parsed = rejectSchema.safeParse(body);

    const application = await db.sellerApplication.findUnique({ where: { id } });
    if (!application) {
      return Response.json({ error: "Application not found" }, { status: 404 });
    }
    if (application.status !== "pending") {
      return Response.json({ error: "Application already processed" }, { status: 409 });
    }

    const updated = await db.sellerApplication.update({
      where: { id },
      data: {
        status: "rejected",
        reviewedAt: new Date(),
      },
    });

    return Response.json({ application: updated });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "Forbidden") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Seller reject error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
