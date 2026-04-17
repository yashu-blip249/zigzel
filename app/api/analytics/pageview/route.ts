import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const pageviewSchema = z.object({
  path: z.string().min(1).max(500),
  productId: z.string().optional(),
  sessionId: z.string().optional(),
  country: z.string().max(10).optional(),
  device: z.string().max(50).optional(),
  referrer: z.string().max(500).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = pageviewSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { path, productId, sessionId, country, device, referrer } = parsed.data;

    // Rate limit: max 1 pageview per session+path per 5 seconds
    if (sessionId) {
      const recent = await db.pageView.findFirst({
        where: {
          sessionId,
          path,
          createdAt: { gte: new Date(Date.now() - 5000) },
        },
      });
      if (recent) {
        return Response.json({ ok: true, deduplicated: true });
      }
    }

    const pageview = await db.pageView.create({
      data: { path, productId, sessionId, country, device, referrer },
    });

    return Response.json({ ok: true, id: pageview.id }, { status: 201 });
  } catch (error) {
    console.error("Pageview error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
