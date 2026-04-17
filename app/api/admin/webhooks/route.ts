import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";

const createWebhookSchema = z.object({
  url: z.string().url(),
  secret: z.string().min(10),
  events: z.array(z.string()).min(1),
});

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = createWebhookSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const endpoint = await db.webhookEndpoint.create({
      data: {
        url: parsed.data.url,
        secret: parsed.data.secret,
        events: parsed.data.events,
      },
    });

    return Response.json({
      endpoint: {
        id: endpoint.id,
        url: endpoint.url,
        events: endpoint.events,
        isActive: endpoint.isActive,
        failureCount: endpoint.failureCount,
        lastCalledAt: endpoint.lastCalledAt
          ? formatDate(endpoint.lastCalledAt)
          : null,
        createdAt: formatDate(endpoint.createdAt),
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Forbidden") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Create webhook error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
