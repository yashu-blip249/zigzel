import { db } from "@/lib/db";

export async function GET() {
  try {
    const collections = await db.collection.findMany({
      where: { isPublished: true },
      include: {
        items: {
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
          orderBy: { sortOrder: "asc" },
        },
      },
      orderBy: { sortOrder: "asc" },
    });

    // Filter out items for non-published products
    const filtered = collections.map((c) => ({
      ...c,
      items: c.items.filter((item) => item.product.status === "PUBLISHED"),
    }));

    return Response.json({ collections: filtered });
  } catch (error) {
    console.error("Collections GET error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
