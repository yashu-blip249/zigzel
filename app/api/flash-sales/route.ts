import { db } from "@/lib/db";

export async function GET() {
  try {
    const now = new Date();

    const flashSales = await db.flashSale.findMany({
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
      orderBy: { endsAt: "asc" },
    });

    // Only include published products
    const filtered = flashSales.filter((fs) => fs.product.status === "PUBLISHED");

    return Response.json({ flashSales: filtered });
  } catch (error) {
    console.error("Flash sales GET error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
