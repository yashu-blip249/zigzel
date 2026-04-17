import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

const applySchema = z.object({
  storeName: z.string().min(2).max(100),
  bio: z.string().min(10).max(2000),
  reason: z.string().min(10).max(2000),
  sampleLinks: z.array(z.string().url()).max(5).optional().default([]),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const parsed = applySchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { storeName, bio, reason, sampleLinks } = parsed.data;

    // Check for existing pending application
    const existing = await db.sellerApplication.findFirst({
      where: { userId: session.user.id, status: "pending" },
    });
    if (existing) {
      return Response.json({ error: "You already have a pending application" }, { status: 409 });
    }

    const application = await db.sellerApplication.create({
      data: {
        userId: session.user.id,
        storeName,
        bio,
        reason,
        sampleLinks,
      },
    });

    return Response.json({ application }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Seller apply error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
