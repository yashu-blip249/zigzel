import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";

function validateApiKey(request: NextRequest): boolean {
  const apiKey = request.headers.get("x-api-key");
  return !!apiKey && apiKey === process.env.OWNER_API_KEY;
}

const createProductSchema = z.object({
  title: z.string().min(2).max(200),
  shortDescription: z.string().min(10).max(300),
  description: z.any(),
  price: z.number().int().min(100),
  previewImageKey: z.string().min(1),
  fileKey: z.string().min(1),
  fileName: z.string().min(1),
  fileSize: z.number().int().min(1),
  fileType: z.string().min(1),
  categoryId: z.string().min(1),
});

const subscribeHookSchema = z.object({
  hookUrl: z.string().url(),
  event: z.string().min(1),
});

export async function GET(request: NextRequest) {
  if (!validateApiKey(request)) {
    return Response.json({ error: "Invalid API key" }, { status: 401 });
  }

  try {
    const resource = request.nextUrl.searchParams.get("resource") || "products";

    switch (resource) {
      case "products": {
        const products = await db.product.findMany({
          where: { status: "PUBLISHED" },
          select: { id: true, title: true, slug: true, price: true, createdAt: true },
          orderBy: { createdAt: "desc" },
          take: 50,
        });
        return Response.json(products);
      }
      case "orders": {
        const orders = await db.order.findMany({
          select: {
            id: true, email: true, totalAmount: true, status: true, createdAt: true,
            items: { select: { title: true, price: true, quantity: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 50,
        });
        return Response.json(orders);
      }
      case "customers": {
        const customers = await db.user.findMany({
          select: { id: true, name: true, email: true, createdAt: true },
          orderBy: { createdAt: "desc" },
          take: 50,
        });
        return Response.json(customers);
      }
      default:
        return Response.json({ error: "Unknown resource" }, { status: 400 });
    }
  } catch (error) {
    console.error("Zapier GET error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!validateApiKey(request)) {
    return Response.json({ error: "Invalid API key" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const action = request.nextUrl.searchParams.get("action") || "create_product";

    switch (action) {
      case "create_product": {
        const parsed = createProductSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
        }
        let slug = slugify(parsed.data.title);
        const existing = await db.product.findUnique({ where: { slug } });
        if (existing) slug = `${slug}-${Date.now()}`;

        const product = await db.product.create({
          data: { ...parsed.data, slug, status: "DRAFT" },
        });
        return Response.json({ product }, { status: 201 });
      }

      case "subscribe": {
        const parsed = subscribeHookSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
        }
        const crypto = await import("crypto");
        const endpoint = await db.webhookEndpoint.create({
          data: {
            url: parsed.data.hookUrl,
            events: [parsed.data.event],
            secret: `whsec_${crypto.randomBytes(24).toString("hex")}`,
          },
        });
        return Response.json({ id: endpoint.id }, { status: 201 });
      }

      case "unsubscribe": {
        const hookId = body.id;
        if (!hookId) return Response.json({ error: "id required" }, { status: 400 });
        await db.webhookEndpoint.delete({ where: { id: hookId } }).catch(() => null);
        return Response.json({ ok: true });
      }

      default:
        return Response.json({ error: "Unknown action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Zapier POST error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
