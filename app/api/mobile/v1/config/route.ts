export async function GET() {
  try {
    return Response.json({
      storeName: "Zivowan",
      tagline: "Premium Health & Wellness Digital Products",
      logo: `${process.env.NEXT_PUBLIC_SITE_URL}/logo.png`,
      colors: {
        primary: "#1A3A2A",
        secondary: "#F5F0E8",
        accent: "#D4A853",
        background: "#FFFFFF",
        text: "#1A1A1A",
      },
      features: {
        membership: true,
        bundles: true,
        affiliates: true,
        reviews: true,
        pushNotifications: true,
      },
      currency: "USD",
      currencySymbol: "$",
      supportEmail: "support@zivowan.com",
      socialLinks: {
        twitter: process.env.TWITTER_URL || null,
        instagram: process.env.INSTAGRAM_URL || null,
      },
    });
  } catch (error) {
    console.error("Mobile config error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
