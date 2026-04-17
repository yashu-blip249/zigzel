import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CopySnippetButton } from "./copy-snippet-button";

export const dynamic = "force-dynamic";

const banners = [
  {
    name: "Leaderboard (728x90)",
    width: 728,
    height: 90,
    url: "/banners/leaderboard.png",
  },
  {
    name: "Medium Rectangle (300x250)",
    width: 300,
    height: 250,
    url: "/banners/medium-rect.png",
  },
  {
    name: "Skyscraper (160x600)",
    width: 160,
    height: 600,
    url: "/banners/skyscraper.png",
  },
];

export default async function AffiliateAssetsPage() {
  const session = await requireAuth();

  const affiliate = await db.affiliate.findUnique({
    where: { userId: session.user.id },
  });

  if (!affiliate) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Marketing Assets</h1>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">
              Join the affiliate program to access marketing assets.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const refLink = `${siteUrl}/?ref=${affiliate.code}`;

  const copySnippets = [
    {
      label: "Social Media Post",
      text: `Check out Zivowan for premium digital products! Use my link for the best deals: ${refLink}`,
    },
    {
      label: "Email Copy",
      text: `Hi there,\n\nI wanted to share Zivowan with you - it's an amazing marketplace for digital products. Browse their collection here: ${refLink}\n\nBest regards`,
    },
    {
      label: "Blog Paragraph",
      text: `If you're looking for high-quality digital products, I highly recommend Zivowan. They offer a curated selection of tools and resources that have helped me tremendously. You can check them out at ${refLink}`,
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Marketing Assets</h1>

      <Card>
        <CardHeader>
          <CardTitle>Banner Images</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {banners.map((banner) => {
              const htmlCode = `<a href="${refLink}" target="_blank" rel="noopener"><img src="${siteUrl}${banner.url}" width="${banner.width}" height="${banner.height}" alt="Zivowan" /></a>`;
              return (
                <div key={banner.name} className="space-y-2">
                  <h3 className="text-sm font-medium">{banner.name}</h3>
                  <div className="rounded-lg border bg-gray-50 p-4">
                    <div
                      className="mx-auto bg-gradient-to-r from-emerald-100 to-emerald-50 flex items-center justify-center text-emerald-700 text-sm font-medium rounded"
                      style={{
                        width: Math.min(banner.width, 600),
                        height: Math.min(banner.height, 200),
                      }}
                    >
                      {banner.width} x {banner.height}
                    </div>
                  </div>
                  <CopySnippetButton label="Copy HTML" text={htmlCode} />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Copy Snippets</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {copySnippets.map((snippet) => (
              <div key={snippet.label} className="space-y-2">
                <h3 className="text-sm font-medium">{snippet.label}</h3>
                <div className="rounded-lg border bg-gray-50 p-3 text-sm text-gray-700 whitespace-pre-wrap">
                  {snippet.text}
                </div>
                <CopySnippetButton label="Copy Text" text={snippet.text} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
