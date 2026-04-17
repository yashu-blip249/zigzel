import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { validateOwnerApiKey, unauthorizedResponse } from "@/lib/owner-auth";

const updateWebhookSchema = z.object({
  url: z.string().url().optional(),
  events: z.array(z.string()).min(1).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!validateOwnerApiKey(request)) return unauthorizedResponse();

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = updateWebhookSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const endpoint = await db.webhookEndpoint.findUnique({ where: { id } });
    if (!endpoint) {
      return Response.json({ error: "Endpoint not found" }, { status: 404 });
    }

    const updated = await db.webhookEndpoint.update({
      where: { id },
      data: parsed.data,
    });

    return Response.json({ endpoint: updated });
  } catch (error) {
    console.error("Update webhook error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!validateOwnerApiKey(_request)) return unauthorizedResponse();

  try {
    const { id } = await params;

    const endpoint = await db.webhookEndpoint.findUnique({ where: { id } });
    if (!endpoint) {
      return Response.json({ error: "Endpoint not found" }, { status: 404 });
    }

    await db.webhookEndpoint.delete({ where: { id } });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Delete webhook error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
