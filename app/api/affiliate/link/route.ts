import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { absoluteUrl } from "@/lib/utils";

const querySchema = z.object({
  productUrl: z.string().min(1),
});

export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth();

    const parsed = querySchema.safeParse(
      Object.fromEntries(request.nextUrl.searchParams)
    );
    if (!parsed.success) {
      return Response.json({ error: "productUrl query param is required" }, { status: 400 });
    }

    const affiliate = await db.affiliate.findUnique({
      where: { userId: session.user.id },
    });

    if (!affiliate) {
      return Response.json({ error: "Not an affiliate" }, { status: 404 });
    }

    const { productUrl } = parsed.data;
    const separator = productUrl.includes("?") ? "&" : "?";
    const affiliateLink = `${absoluteUrl(productUrl)}${separator}ref=${affiliate.code}`;

    return Response.json({ link: affiliateLink, code: affiliate.code });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Affiliate link error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
