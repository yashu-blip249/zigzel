import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://zivowan.com";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const products = await db.product.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      slug: true,
      title: true,
      shortDescription: true,
      createdAt: true,
      category: { select: { name: true } },
    },
  });

  const items = products
    .map(
      (product) => `    <item>
      <title>${escapeXml(product.title)}</title>
      <link>${siteUrl}/shop/${escapeXml(product.slug)}</link>
      <description>${escapeXml(product.shortDescription)}</description>
      <pubDate>${product.createdAt.toUTCString()}</pubDate>
      <guid isPermaLink="true">${siteUrl}/shop/${escapeXml(product.slug)}</guid>
      <category>${escapeXml(product.category.name)}</category>
    </item>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Zivowan</title>
    <link>${siteUrl}</link>
    <description>The Mental Health Marketplace — Therapy Worksheets, CBT Tools, Meditation Guides &amp; Professional Resources</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
