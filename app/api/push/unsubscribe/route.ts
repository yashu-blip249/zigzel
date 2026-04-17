import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

const unsubSchema = z.object({
  endpoint: z.string().url(),
});

export async function DELETE(request: NextRequest) {
  try {
    await requireAuth();
    const body = await request.json();
    const parsed = unsubSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    await db.pushSubscription.delete({
      where: { endpoint: parsed.data.endpoint },
    }).catch(() => null);

    return Response.json({ ok: true });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Push unsubscribe error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
