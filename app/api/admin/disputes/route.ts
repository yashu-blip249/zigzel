import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const url = request.nextUrl;
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "20")));
    const status = url.searchParams.get("status"); // open, resolved, rejected

    const where = status ? { status } : {};

    const [disputes, total] = await Promise.all([
      db.dispute.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true } },
          order: {
            select: {
              id: true,
              totalAmount: true,
              status: true,
              createdAt: true,
              items: { select: { title: true, price: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.dispute.count({ where }),
    ]);

    return Response.json({
      disputes,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    console.error("Admin disputes GET error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
