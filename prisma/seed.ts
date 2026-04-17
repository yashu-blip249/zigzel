import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const db = new PrismaClient({ adapter });

async function main() {
  // Create categories
  const categories = await Promise.all([
    db.category.upsert({
      where: { slug: "nutrition" },
      update: {},
      create: { name: "Nutrition", slug: "nutrition", description: "Meal plans, recipes, and dietary guides", icon: "🥗", sortOrder: 1 },
    }),
    db.category.upsert({
      where: { slug: "fitness" },
      update: {},
      create: { name: "Fitness", slug: "fitness", description: "Workout programs and exercise guides", icon: "💪", sortOrder: 2 },
    }),
    db.category.upsert({
      where: { slug: "mindfulness" },
      update: {},
      create: { name: "Mindfulness", slug: "mindfulness", description: "Meditation, journaling, and mental wellness", icon: "🧘", sortOrder: 3 },
    }),
    db.category.upsert({
      where: { slug: "supplements" },
      update: {},
      create: { name: "Supplements", slug: "supplements", description: "Supplement guides and protocols", icon: "💊", sortOrder: 4 },
    }),
    db.category.upsert({
      where: { slug: "sleep" },
      update: {},
      create: { name: "Sleep", slug: "sleep", description: "Sleep optimization and recovery", icon: "😴", sortOrder: 5 },
    }),
    db.category.upsert({
      where: { slug: "templates" },
      update: {},
      create: { name: "Templates", slug: "templates", description: "Planners, trackers, and spreadsheets", icon: "📋", sortOrder: 6 },
    }),
  ]);

  // Create sample products
  const products = [
    {
      slug: "complete-keto-meal-plan",
      title: "Complete Keto Meal Plan — 30 Days",
      shortDescription: "A comprehensive 30-day ketogenic meal plan with shopping lists, macros calculated, and 90+ recipes for every meal.",
      description: { type: "doc", content: "Full keto meal plan with detailed instructions." },
      price: 2999,
      compareAtPrice: 4999,
      previewImageKey: "/icon-512.png",
      fileKey: "files/keto-plan.pdf",
      fileName: "keto-meal-plan.pdf",
      fileSize: 5242880,
      fileType: "application/pdf",
      categoryId: categories[0].id,
      status: "PUBLISHED" as const,
      isFeatured: true,
      tags: ["keto", "meal-plan", "recipes", "weight-loss"],
      averageRating: 4.8,
      reviewCount: 124,
      downloadCount: 2847,
    },
    {
      slug: "hiit-home-workout-program",
      title: "12-Week HIIT Home Workout Program",
      shortDescription: "No equipment needed. Progressive HIIT program with video guides, warm-ups, and cool-downs for all fitness levels.",
      description: { type: "doc", content: "Complete HIIT program for home workouts." },
      price: 1999,
      compareAtPrice: 3499,
      previewImageKey: "/icon-512.png",
      fileKey: "files/hiit-program.pdf",
      fileName: "hiit-workout-program.pdf",
      fileSize: 8388608,
      fileType: "application/pdf",
      categoryId: categories[1].id,
      status: "PUBLISHED" as const,
      isFeatured: true,
      tags: ["hiit", "home-workout", "no-equipment", "fitness"],
      averageRating: 4.6,
      reviewCount: 89,
      downloadCount: 1923,
    },
    {
      slug: "mindful-morning-journal",
      title: "Mindful Morning Journal — Digital Template",
      shortDescription: "Start each day with intention. Printable journal pages with gratitude prompts, daily affirmations, and reflection exercises.",
      description: { type: "doc", content: "Daily mindfulness journal template." },
      price: 1499,
      previewImageKey: "/icon-512.png",
      fileKey: "files/journal.pdf",
      fileName: "mindful-journal.pdf",
      fileSize: 3145728,
      fileType: "application/pdf",
      categoryId: categories[2].id,
      status: "PUBLISHED" as const,
      isFeatured: true,
      tags: ["journal", "mindfulness", "gratitude", "morning-routine"],
      averageRating: 4.9,
      reviewCount: 67,
      downloadCount: 1456,
    },
    {
      slug: "supplement-stack-guide",
      title: "The Evidence-Based Supplement Stack Guide",
      shortDescription: "Research-backed supplement recommendations organized by goal: energy, sleep, muscle, immunity, and longevity.",
      description: { type: "doc", content: "Complete supplement guide with research." },
      price: 2499,
      previewImageKey: "/icon-512.png",
      fileKey: "files/supplements.pdf",
      fileName: "supplement-guide.pdf",
      fileSize: 4194304,
      fileType: "application/pdf",
      categoryId: categories[3].id,
      status: "PUBLISHED" as const,
      isFeatured: true,
      tags: ["supplements", "research", "health", "longevity"],
      averageRating: 4.7,
      reviewCount: 45,
      downloadCount: 987,
    },
    {
      slug: "deep-sleep-protocol",
      title: "Deep Sleep Protocol — Complete Guide",
      shortDescription: "Optimize your sleep with science-backed techniques. Includes sleep hygiene checklist, supplement timing, and environment setup.",
      description: { type: "doc", content: "Sleep optimization protocol." },
      price: 1999,
      compareAtPrice: 2999,
      previewImageKey: "/icon-512.png",
      fileKey: "files/sleep.pdf",
      fileName: "deep-sleep-protocol.pdf",
      fileSize: 2097152,
      fileType: "application/pdf",
      categoryId: categories[4].id,
      status: "PUBLISHED" as const,
      isFeatured: true,
      tags: ["sleep", "recovery", "protocol", "biohacking"],
      averageRating: 4.5,
      reviewCount: 56,
      downloadCount: 1234,
    },
    {
      slug: "wellness-habit-tracker",
      title: "Ultimate Wellness Habit Tracker — Notion + Sheets",
      shortDescription: "Track water intake, workouts, sleep, supplements, meals, and mood. Compatible with Notion and Google Sheets.",
      description: { type: "doc", content: "Comprehensive habit tracking templates." },
      price: 999,
      previewImageKey: "/icon-512.png",
      fileKey: "files/tracker.zip",
      fileName: "wellness-tracker.zip",
      fileSize: 1048576,
      fileType: "application/zip",
      categoryId: categories[5].id,
      status: "PUBLISHED" as const,
      isFeatured: true,
      tags: ["template", "habit-tracker", "notion", "google-sheets"],
      averageRating: 4.4,
      reviewCount: 78,
      downloadCount: 3456,
    },
    {
      slug: "plant-based-protein-cookbook",
      title: "Plant-Based Protein Cookbook — 60 Recipes",
      shortDescription: "High-protein vegan and vegetarian recipes with macros, prep time, and beautiful photography. PDF + printable recipe cards.",
      description: { type: "doc", content: "Plant-based protein recipes." },
      price: 2499,
      previewImageKey: "/icon-512.png",
      fileKey: "files/cookbook.pdf",
      fileName: "plant-protein-cookbook.pdf",
      fileSize: 15728640,
      fileType: "application/pdf",
      categoryId: categories[0].id,
      status: "PUBLISHED" as const,
      isFeatured: false,
      tags: ["vegan", "protein", "recipes", "cookbook"],
      averageRating: 4.3,
      reviewCount: 34,
      downloadCount: 567,
    },
    {
      slug: "yoga-flexibility-guide",
      title: "30-Day Yoga Flexibility Challenge",
      shortDescription: "Illustrated yoga poses with modifications for beginners. Includes daily sequences and progress tracking sheet.",
      description: { type: "doc", content: "Yoga flexibility program." },
      price: 1799,
      previewImageKey: "/icon-512.png",
      fileKey: "files/yoga.pdf",
      fileName: "yoga-flexibility.pdf",
      fileSize: 6291456,
      fileType: "application/pdf",
      categoryId: categories[1].id,
      status: "PUBLISHED" as const,
      isFeatured: false,
      tags: ["yoga", "flexibility", "stretching", "beginners"],
      averageRating: 4.6,
      reviewCount: 42,
      downloadCount: 789,
    },
  ];

  for (const product of products) {
    await db.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: product,
    });
  }

  // Create a bundle
  const allProducts = await db.product.findMany({ take: 4, where: { status: "PUBLISHED" } });
  await db.bundle.upsert({
    where: { slug: "wellness-starter-bundle" },
    update: {},
    create: {
      slug: "wellness-starter-bundle",
      title: "Wellness Starter Bundle",
      shortDescription: "Everything you need to kickstart your wellness journey. Includes our top 4 products at 40% off.",
      description: { type: "doc", content: "Complete wellness bundle." },
      price: 4999,
      compareAtPrice: 8996,
      previewImageKey: "/icon-512.png",
      isPublished: true,
      isFeatured: true,
      items: {
        create: allProducts.map((p) => ({ productId: p.id })),
      },
    },
  });

  // Create admin user
  await db.user.upsert({
    where: { email: "admin@zivowan.com" },
    update: { role: "ADMIN" },
    create: {
      email: "admin@zivowan.com",
      name: "Admin",
      role: "ADMIN",
      referralCode: "VV-ADMIN1",
    },
  });

  console.log("Seed complete: 6 categories, 8 products, 1 bundle, 1 admin user");
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect());
