import { NextRequest } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const limit = Math.min(50, Math.max(1, parseInt(request.nextUrl.searchParams.get("limit") || "20")));

    const bundles = await db.bundle.findMany({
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
                previewImageKey: true,
                averageRating: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return Response.json({ bundles });
  } catch (error) {
    console.error("Bundles list error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
