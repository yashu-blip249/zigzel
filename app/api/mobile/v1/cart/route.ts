import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";

const cartSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      type: z.enum(["product", "bundle"]),
    })
  ).max(20),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = cartSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { items } = parsed.data;
    const productIds = items.filter((i) => i.type === "product").map((i) => i.id);
    const bundleIds = items.filter((i) => i.type === "bundle").map((i) => i.id);

    const [products, bundles] = await Promise.all([
      productIds.length > 0
        ? db.product.findMany({
            where: { id: { in: productIds }, status: "PUBLISHED" },
            select: {
              id: true,
              slug: true,
              title: true,
              price: true,
              compareAtPrice: true,
              previewImageKey: true,
            },
          })
        : [],
      bundleIds.length > 0
        ? db.bundle.findMany({
            where: { id: { in: bundleIds }, isPublished: true },
            select: {
              id: true,
              slug: true,
              title: true,
              price: true,
              compareAtPrice: true,
              previewImageKey: true,
            },
          })
        : [],
    ]);

    const cartItems = [
      ...products.map((p: { id: string; slug: string; title: string; price: number; compareAtPrice: number | null; previewImageKey: string }) => ({
        id: p.id,
        type: "product" as const,
        slug: p.slug,
        title: p.title,
        price: formatPrice(p.price),
        priceRaw: p.price,
        compareAtPrice: p.compareAtPrice ? formatPrice(p.compareAtPrice) : null,
        imageUrl: p.previewImageKey,
        available: true,
      })),
      ...bundles.map((b: { id: string; slug: string; title: string; price: number; compareAtPrice: number | null; previewImageKey: string }) => ({
        id: b.id,
        type: "bundle" as const,
        slug: b.slug,
        title: b.title,
        price: formatPrice(b.price),
        priceRaw: b.price,
        compareAtPrice: b.compareAtPrice ? formatPrice(b.compareAtPrice) : null,
        imageUrl: b.previewImageKey,
        available: true,
      })),
    ];

    // Flag items that were requested but not found
    const foundIds = new Set([...products.map((p: { id: string }) => p.id), ...bundles.map((b: { id: string }) => b.id)]);
    const unavailable = items.filter((i) => !foundIds.has(i.id)).map((i) => i.id);

    const subtotal = cartItems.reduce((sum, item) => sum + item.priceRaw, 0);

    return Response.json({
      items: cartItems,
      unavailable,
      subtotal: formatPrice(subtotal),
      subtotalRaw: subtotal,
      itemCount: cartItems.length,
    });
  } catch (error) {
    console.error("Mobile cart sync error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
