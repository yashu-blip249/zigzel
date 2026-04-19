import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();

    const products = await db.product.findMany({
      include: { category: { select: { name: true, slug: true } } },
      orderBy: { createdAt: "desc" },
    });

    const headers = ["title", "shortDescription", "price", "compareAtPrice", "categorySlug", "status", "isFeatured", "tags"];
    const csvRows = [headers.join(",")];

    for (const p of products) {
      csvRows.push([
        `"${p.title.replace(/"/g, '""')}"`,
        `"${p.shortDescription.replace(/"/g, '""')}"`,
        (p.price / 100).toFixed(2),
        p.compareAtPrice ? (p.compareAtPrice / 100).toFixed(2) : "",
        p.category?.slug || "",
        p.status,
        p.isFeatured ? "true" : "false",
        `"${(p.tags || []).join(",")}"`,
      ].join(","));
    }

    return new Response(csvRows.join("\n"), {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="zivowan-products-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
