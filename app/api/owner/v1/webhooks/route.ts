import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { validateOwnerApiKey, unauthorizedResponse } from "@/lib/owner-auth";
import crypto from "crypto";

const createWebhookSchema = z.object({
  url: z.string().url(),
  events: z.array(z.string()).min(1),
});

export async function GET(request: NextRequest) {
  if (!validateOwnerApiKey(request)) return unauthorizedResponse();

  try {
    const endpoints = await db.webhookEndpoint.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        url: true,
        events: true,
        isActive: true,
        failureCount: true,
        lastCalledAt: true,
        createdAt: true,
      },
    });

    return Response.json({ endpoints });
  } catch (error) {
    console.error("List webhooks error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!validateOwnerApiKey(request)) return unauthorizedResponse();

  try {
    const body = await request.json();
    const parsed = createWebhookSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const secret = `whsec_${crypto.randomBytes(24).toString("hex")}`;

    const endpoint = await db.webhookEndpoint.create({
      data: {
        url: parsed.data.url,
        events: parsed.data.events,
        secret,
      },
    });

    return Response.json({ endpoint }, { status: 201 });
  } catch (error) {
    console.error("Create webhook error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
