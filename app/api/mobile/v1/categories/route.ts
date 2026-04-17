import { db } from "@/lib/db";

export async function GET() {
  try {
    const categories = await db.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        icon: true,
        _count: {
          select: {
            products: { where: { status: "PUBLISHED" } },
          },
        },
      },
    });

    return Response.json({
      categories: categories.map((c: typeof categories[number]) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        icon: c.icon,
        productCount: c._count.products,
      })),
    });
  } catch (error) {
    console.error("Mobile categories error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
