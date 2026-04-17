import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { validateOwnerApiKey, unauthorizedResponse } from "@/lib/owner-auth";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!validateOwnerApiKey(request)) return unauthorizedResponse();

  try {
    const { id } = await params;
    const url = request.nextUrl;
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "20")));

    const endpoint = await db.webhookEndpoint.findUnique({ where: { id } });
    if (!endpoint) {
      return Response.json({ error: "Endpoint not found" }, { status: 404 });
    }

    const [deliveries, total] = await Promise.all([
      db.webhookDelivery.findMany({
        where: { endpointId: id },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.webhookDelivery.count({ where: { endpointId: id } }),
    ]);

    return Response.json({
      deliveries,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("List deliveries error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
