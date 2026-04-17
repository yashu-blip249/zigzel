import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const db = new PrismaClient({ adapter });

async function main() {
  const categories = await db.category.findMany();
  const catMap: Record<string, string> = {};
  for (const c of categories) catMap[c.slug] = c.id;

  const moreProducts = [
    // Nutrition
    { slug: "anti-inflammatory-diet-guide", title: "Anti-Inflammatory Diet Guide", shortDescription: "Reduce chronic inflammation with this 60-page guide. Includes food lists, 7-day meal plan, and supplement recommendations.", price: 1999, compareAtPrice: 2999, categoryId: catMap["nutrition"], tags: ["anti-inflammatory", "diet", "health"], averageRating: 4.7, reviewCount: 53, downloadCount: 1120 },
    { slug: "macro-tracking-spreadsheet", title: "Macro Tracking Spreadsheet — Google Sheets", shortDescription: "Automated macro calculator and daily tracker. Set goals, log meals, see charts. Works in Google Sheets and Excel.", price: 799, categoryId: catMap["nutrition"], tags: ["macros", "tracking", "spreadsheet"], averageRating: 4.5, reviewCount: 89, downloadCount: 3200 },
    { slug: "gut-health-reset", title: "21-Day Gut Health Reset Program", shortDescription: "Heal your gut in 3 weeks. Elimination protocol, reintroduction guide, probiotic recommendations, and 40+ gut-friendly recipes.", price: 2499, compareAtPrice: 3999, categoryId: catMap["nutrition"], tags: ["gut-health", "reset", "recipes"], averageRating: 4.9, reviewCount: 38, downloadCount: 870, isFeatured: true },
    // Fitness
    { slug: "strength-training-bible", title: "Strength Training Bible — 200+ Exercises", shortDescription: "Complete illustrated guide to strength training. Beginner to advanced programs, form cues, and progressive overload templates.", price: 3499, compareAtPrice: 4999, categoryId: catMap["fitness"], tags: ["strength", "training", "exercises"], averageRating: 4.8, reviewCount: 112, downloadCount: 2340 },
    { slug: "running-plan-5k-to-marathon", title: "From 5K to Marathon — Training Plans", shortDescription: "Progressive running plans for every distance. 5K, 10K, half marathon, and full marathon. Includes pace charts and recovery protocols.", price: 1999, categoryId: catMap["fitness"], tags: ["running", "marathon", "training-plan"], averageRating: 4.6, reviewCount: 67, downloadCount: 1560 },
    { slug: "mobility-routine-pdf", title: "15-Minute Daily Mobility Routine", shortDescription: "Fix posture, reduce pain, and move better with this illustrated daily mobility flow. No equipment needed. PDF + video links.", price: 999, categoryId: catMap["fitness"], tags: ["mobility", "stretching", "posture"], averageRating: 4.4, reviewCount: 94, downloadCount: 4100, isFeatured: true },
    // Mindfulness
    { slug: "anxiety-management-workbook", title: "Anxiety Management Workbook — CBT Exercises", shortDescription: "Evidence-based CBT workbook for managing anxiety. 50+ exercises, thought records, exposure hierarchies, and breathing techniques.", price: 2499, categoryId: catMap["mindfulness"], tags: ["anxiety", "cbt", "workbook", "mental-health"], averageRating: 4.9, reviewCount: 76, downloadCount: 1890 },
    { slug: "digital-detox-challenge", title: "30-Day Digital Detox Challenge", shortDescription: "Reclaim your attention and reduce screen time. Daily challenges, journaling prompts, and replacement activities for a healthier relationship with tech.", price: 1299, compareAtPrice: 1999, categoryId: catMap["mindfulness"], tags: ["digital-detox", "screen-time", "mindfulness"], averageRating: 4.3, reviewCount: 42, downloadCount: 920 },
    // Supplements
    { slug: "nootropics-guide", title: "The Complete Nootropics Guide", shortDescription: "Cognitive enhancement guide. Covers 30+ nootropics with dosages, stacks, research references, and safety profiles.", price: 1999, categoryId: catMap["supplements"], tags: ["nootropics", "cognitive", "brain"], averageRating: 4.6, reviewCount: 58, downloadCount: 1340 },
    { slug: "vitamin-d-protocol", title: "Vitamin D Optimization Protocol", shortDescription: "Everything about vitamin D: testing, optimal levels, dosing by body weight, cofactors (K2, magnesium), and seasonal adjustment.", price: 999, compareAtPrice: 1499, categoryId: catMap["supplements"], tags: ["vitamin-d", "protocol", "health"], averageRating: 4.7, reviewCount: 31, downloadCount: 760 },
    // Sleep
    { slug: "sleep-hygiene-checklist", title: "Ultimate Sleep Hygiene Checklist & Tracker", shortDescription: "Printable sleep hygiene checklist with habit tracker. Covers light exposure, temperature, supplements, wind-down routine, and more.", price: 699, categoryId: catMap["sleep"], tags: ["sleep", "checklist", "tracker"], averageRating: 4.5, reviewCount: 103, downloadCount: 5200, isFeatured: true },
    { slug: "circadian-rhythm-guide", title: "Circadian Rhythm Optimization Guide", shortDescription: "Align your biology with your schedule. Light therapy timing, meal timing, exercise timing, and supplement protocols for each chronotype.", price: 1999, categoryId: catMap["sleep"], tags: ["circadian", "rhythm", "chronotype"], averageRating: 4.8, reviewCount: 29, downloadCount: 680 },
    // Templates
    { slug: "notion-health-dashboard", title: "Notion Health Dashboard — Complete Template", shortDescription: "All-in-one Notion template for health tracking. Workouts, meals, supplements, sleep, mood, habits, and doctor visits. Beautifully designed.", price: 1499, compareAtPrice: 2499, categoryId: catMap["templates"], tags: ["notion", "template", "dashboard", "health"], averageRating: 4.7, reviewCount: 145, downloadCount: 6100 },
    { slug: "meal-prep-planner", title: "Weekly Meal Prep Planner & Shopping List", shortDescription: "Plan your meals for the week, auto-generate shopping lists, and track nutrition. Works in Google Sheets, Excel, and Notion.", price: 899, categoryId: catMap["templates"], tags: ["meal-prep", "planner", "shopping-list"], averageRating: 4.4, reviewCount: 82, downloadCount: 3800 },
    { slug: "fitness-journal-template", title: "Printable Fitness Journal — 90 Days", shortDescription: "Log workouts, track PRs, set goals, and measure progress. 90-day printable journal with habit tracker and body measurement log.", price: 1199, categoryId: catMap["templates"], tags: ["fitness", "journal", "printable"], averageRating: 4.6, reviewCount: 61, downloadCount: 2100 },
  ];

  for (const p of moreProducts) {
    await db.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        ...p,
        description: { type: "doc", content: p.shortDescription },
        previewImageKey: "/icon-512.png",
        fileKey: `files/${p.slug}.pdf`,
        fileName: `${p.slug}.pdf`,
        fileSize: 2097152 + Math.floor(Math.random() * 8000000),
        fileType: "application/pdf",
        status: "PUBLISHED",
        isFeatured: p.isFeatured ?? false,
      },
    });
  }

  console.log(`Seeded ${moreProducts.length} additional products`);
}

main().catch(console.error).finally(() => db.$disconnect());
