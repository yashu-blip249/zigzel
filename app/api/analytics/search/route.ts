import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const searchLogSchema = z.object({
  query: z.string().min(1).max(200),
  resultCount: z.number().int().min(0),
  userId: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = searchLogSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const entry = await db.searchQuery.create({ data: parsed.data });
    return Response.json({ ok: true, id: entry.id }, { status: 201 });
  } catch (error) {
    console.error("Search log error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
