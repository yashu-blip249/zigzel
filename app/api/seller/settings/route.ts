import { NextRequest } from "next/server";
import { z } from "zod";
import { requireSeller } from "@/lib/auth";
import { db } from "@/lib/db";

const updateSchema = z.object({
  storeName: z.string().min(2).max(100).optional(),
  bio: z.string().max(1000).optional(),
  websiteUrl: z.string().url().optional().or(z.literal("")),
});

export async function PATCH(request: NextRequest) {
  try {
    const { seller } = await requireSeller();
    const body = await request.json();
    const data = updateSchema.parse(body);

    const updated = await db.seller.update({
      where: { id: seller.id },
      data: {
        ...(data.storeName !== undefined && { storeName: data.storeName }),
        ...(data.bio !== undefined && { bio: data.bio }),
        ...(data.websiteUrl !== undefined && { websiteUrl: data.websiteUrl || null }),
      },
    });

    return Response.json({ seller: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: error.issues }, { status: 400 });
    }
    if (error instanceof Error && error.message === "Not an approved seller") {
      return Response.json({ error: "Not an approved seller" }, { status: 403 });
    }
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
