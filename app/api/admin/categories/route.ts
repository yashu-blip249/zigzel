import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";

const createCategorySchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
  icon: z.string().max(50).optional(),
  sortOrder: z.number().int().optional().default(0),
});

export async function GET() {
  try {
    await requireAdmin();

    const categories = await db.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: true } } },
    });

    return Response.json({ categories });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    console.error("Admin categories list error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = createCategorySchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const slug = slugify(parsed.data.name);
    const existing = await db.category.findUnique({ where: { slug } });
    if (existing) {
      return Response.json({ error: "Category with this name already exists" }, { status: 409 });
    }

    const category = await db.category.create({
      data: { ...parsed.data, slug },
    });

    return Response.json({ category }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    console.error("Admin category create error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
