import { db } from "@/lib/db";

export async function GET() {
  try {
    const now = new Date();

    // Get products on sale (compareAtPrice set) and active flash sales
    const [saleProducts, flashSales] = await Promise.all([
      db.product.findMany({
        where: {
          status: "PUBLISHED",
          compareAtPrice: { not: null },
        },
        select: {
          id: true,
          slug: true,
          title: true,
          shortDescription: true,
          price: true,
          compareAtPrice: true,
          previewImageKey: true,
          averageRating: true,
          reviewCount: true,
        },
      }),
      db.flashSale.findMany({
        where: {
          isActive: true,
          startsAt: { lte: now },
          endsAt: { gt: now },
        },
        include: {
          product: {
            select: {
              id: true,
              slug: true,
              title: true,
              shortDescription: true,
              price: true,
              compareAtPrice: true,
              previewImageKey: true,
              averageRating: true,
              reviewCount: true,
              status: true,
            },
          },
        },
      }),
    ]);

    // Calculate discount percentage for sale products
    const deals = saleProducts.map((p) => ({
      ...p,
      type: "sale" as const,
      salePrice: p.price,
      originalPrice: p.compareAtPrice!,
      discountPercent: Math.round(
        ((p.compareAtPrice! - p.price) / p.compareAtPrice!) * 100
      ),
    }));

    // Add flash sale products (that are published and not already in deals)
    const saleProductIds = new Set(deals.map((d) => d.id));
    const flashDeals = flashSales
      .filter((fs) => fs.product.status === "PUBLISHED" && !saleProductIds.has(fs.product.id))
      .map((fs) => ({
        ...fs.product,
        type: "flash_sale" as const,
        salePrice: fs.salePrice,
        originalPrice: fs.product.price,
        discountPercent: Math.round(
          ((fs.product.price - fs.salePrice) / fs.product.price) * 100
        ),
        endsAt: fs.endsAt,
      }));

    const allDeals = [...deals, ...flashDeals].sort(
      (a, b) => b.discountPercent - a.discountPercent
    );

    return Response.json({ deals: allDeals });
  } catch (error) {
    console.error("Deals GET error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
