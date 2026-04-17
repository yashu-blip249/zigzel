import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://zivowan.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${siteUrl}/shop`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/membership`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/sell`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/affiliates`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
  ];

  try {
    const [products, categories, sellers] = await Promise.all([
      db.product.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
      db.category.findMany({ select: { slug: true } }),
      db.seller.findMany({ where: { status: "APPROVED" }, select: { storeSlug: true, updatedAt: true } }),
    ]);

    const productPages: MetadataRoute.Sitemap = products.map((p) => ({
      url: `${siteUrl}/shop/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.8,
    }));
    const categoryPages: MetadataRoute.Sitemap = categories.map((c) => ({
      url: `${siteUrl}/shop?category=${c.slug}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7,
    }));
    const storePages: MetadataRoute.Sitemap = sellers.map((s) => ({
      url: `${siteUrl}/store/${s.storeSlug}`, lastModified: s.updatedAt, changeFrequency: "weekly" as const, priority: 0.6,
    }));

    return [...staticPages, ...productPages, ...categoryPages, ...storePages];
  } catch {
    return staticPages;
  }
}
