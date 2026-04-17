import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { recordAffiliateClick } from "@/lib/affiliates";
import { absoluteUrl } from "@/lib/utils";

const trackSchema = z.object({
  ref: z.string().min(1),
  url: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const parsed = trackSchema.safeParse(
      Object.fromEntries(request.nextUrl.searchParams)
    );
    if (!parsed.success) {
      return NextResponse.redirect(absoluteUrl("/"));
    }

    const { ref, url } = parsed.data;
    const destination = url || "/";

    const ipAddress = request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    const userAgent = request.headers.get("user-agent") || undefined;
    const referrer = request.headers.get("referer") || undefined;

    await recordAffiliateClick({
      affiliateCode: ref,
      ipAddress,
      userAgent,
      referrer,
      landed: destination,
    });

    const response = NextResponse.redirect(absoluteUrl(destination));
    response.cookies.set("aff_ref", ref, {
      maxAge: 30 * 24 * 60 * 60, // 30 days
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Affiliate track error:", error);
    return NextResponse.redirect(absoluteUrl("/"));
  }
}
