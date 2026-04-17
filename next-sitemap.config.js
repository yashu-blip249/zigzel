/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://zivowan.com",
  generateRobotsTxt: false,
  exclude: ["/admin/*", "/dashboard/*", "/sell/dashboard/*", "/api/*"],
  generateIndexSitemap: false,
};
