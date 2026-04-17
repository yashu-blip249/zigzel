import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function priceInCents(dollars: number): number {
  return Math.round(dollars * 100);
}

function descriptionJson(text: string) {
  return {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [{ type: "text", text }],
      },
    ],
  };
}

async function main() {
  console.log("Seeding mental health marketplace data...");

  // 1. Delete existing data (cascade-safe order)
  console.log("Clearing existing data...");
  await prisma.bundleItem.deleteMany();
  await prisma.bundle.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.downloadToken.deleteMany();
  await prisma.review.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.recentlyViewed.deleteMany();
  await prisma.collectionItem.deleteMany();
  await prisma.flashSale.deleteMany();
  await prisma.pageView.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  // 2. Create categories
  console.log("Creating mental health categories...");
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: "Therapy Worksheets",
        slug: "therapy-worksheets",
        icon: "\u{1F4CB}",
        description: "CBT, DBT, ACT worksheets for therapists and counselors",
        sortOrder: 1,
      },
    }),
    prisma.category.create({
      data: {
        name: "Journals & Workbooks",
        slug: "journals-workbooks",
        icon: "\u{1F4D3}",
        description: "Self-help journals, guided workbooks for personal growth",
        sortOrder: 2,
      },
    }),
    prisma.category.create({
      data: {
        name: "Meditation & Mindfulness",
        slug: "meditation-mindfulness",
        icon: "\u{1F9D8}",
        description: "Guided meditations, mindfulness exercises and resources",
        sortOrder: 3,
      },
    }),
    prisma.category.create({
      data: {
        name: "Anxiety & Stress",
        slug: "anxiety-stress",
        icon: "\u{1F486}",
        description: "Anxiety management tools, stress reduction resources",
        sortOrder: 4,
      },
    }),
    prisma.category.create({
      data: {
        name: "Depression & Mood",
        slug: "depression-mood",
        icon: "\u{1F305}",
        description: "Depression worksheets, mood tracking and management tools",
        sortOrder: 5,
      },
    }),
    prisma.category.create({
      data: {
        name: "Trauma & PTSD",
        slug: "trauma-ptsd",
        icon: "\u{1F54A}\uFE0F",
        description: "Trauma processing, EMDR resources, grounding techniques",
        sortOrder: 6,
      },
    }),
    prisma.category.create({
      data: {
        name: "Self-Care & Growth",
        slug: "self-care-growth",
        icon: "\u{1F331}",
        description: "Self-care planners, personal growth and development resources",
        sortOrder: 7,
      },
    }),
    prisma.category.create({
      data: {
        name: "Professional Tools",
        slug: "professional-tools",
        icon: "\u{1FA7A}",
        description: "Treatment plans, session notes, intake forms for clinicians",
        sortOrder: 8,
      },
    }),
    prisma.category.create({
      data: {
        name: "Relationship & Social",
        slug: "relationship-social",
        icon: "\u{1F49C}",
        description: "Communication worksheets, boundary setting, couples therapy resources",
        sortOrder: 9,
      },
    }),
    prisma.category.create({
      data: {
        name: "Children & Teens",
        slug: "children-teens",
        icon: "\u{1F9F8}",
        description: "Age-appropriate therapy resources for children and adolescents",
        sortOrder: 10,
      },
    }),
  ]);

  const catMap: Record<string, string> = {};
  for (const cat of categories) {
    catMap[cat.slug] = cat.id;
  }

  // 3. Create products
  console.log("Creating mental health products...");

  const productsData = [
    // Therapy Worksheets
    {
      title: "CBT Thought Record Worksheet Bundle",
      price: 14.99,
      compareAtPrice: 24.99,
      shortDescription: "50 printable CBT thought records with automatic thought identification, cognitive distortions checklist, and balanced thought worksheets. Used by 2,000+ therapists.",
      categorySlug: "therapy-worksheets",
      averageRating: 4.9,
      downloadCount: 2340,
      isFeatured: true,
      tags: ["cbt", "thought-records", "cognitive-distortions", "worksheets"],
    },
    {
      title: "DBT Skills Training Worksheets \u2014 Complete Set",
      price: 29.99,
      compareAtPrice: 49.99,
      shortDescription: "120+ DBT worksheets covering mindfulness, distress tolerance, emotion regulation, and interpersonal effectiveness. Print-ready PDF.",
      categorySlug: "therapy-worksheets",
      averageRating: 4.8,
      downloadCount: 1890,
      isFeatured: true,
      tags: ["dbt", "skills-training", "emotion-regulation", "worksheets"],
    },
    {
      title: "ACT Acceptance & Commitment Therapy Worksheet Pack",
      price: 19.99,
      compareAtPrice: null,
      shortDescription: "40 ACT worksheets including values clarification, cognitive defusion exercises, and committed action plans.",
      categorySlug: "therapy-worksheets",
      averageRating: 4.7,
      downloadCount: 980,
      isFeatured: false,
      tags: ["act", "acceptance", "commitment", "values"],
    },
    {
      title: "Motivational Interviewing Worksheets",
      price: 12.99,
      compareAtPrice: null,
      shortDescription: "25 MI-focused worksheets: change rulers, decisional balance sheets, and readiness assessment tools.",
      categorySlug: "therapy-worksheets",
      averageRating: 4.5,
      downloadCount: 650,
      isFeatured: false,
      tags: ["motivational-interviewing", "change", "assessment"],
    },

    // Journals & Workbooks
    {
      title: "The Anxiety Relief Workbook \u2014 90 Days",
      price: 24.99,
      compareAtPrice: 39.99,
      shortDescription: "Comprehensive 90-day guided workbook for anxiety management. Daily exercises, weekly reflections, exposure hierarchies, and progress tracking.",
      categorySlug: "journals-workbooks",
      averageRating: 4.9,
      downloadCount: 3200,
      isFeatured: true,
      tags: ["anxiety", "workbook", "90-day", "guided"],
    },
    {
      title: "Gratitude & Mindfulness Journal \u2014 Digital PDF",
      price: 9.99,
      compareAtPrice: null,
      shortDescription: "365-day gratitude journal with mindfulness prompts, mood tracking, and weekly reflection pages. Printable A4/Letter.",
      categorySlug: "journals-workbooks",
      averageRating: 4.6,
      downloadCount: 5600,
      isFeatured: false,
      tags: ["gratitude", "mindfulness", "journal", "daily"],
    },
    {
      title: "Shadow Work Journal \u2014 Deep Self-Discovery",
      price: 16.99,
      compareAtPrice: null,
      shortDescription: "60 shadow work prompts with guided exercises for self-exploration, inner child work, and emotional processing.",
      categorySlug: "journals-workbooks",
      averageRating: 4.8,
      downloadCount: 2100,
      isFeatured: false,
      tags: ["shadow-work", "self-discovery", "inner-child"],
    },
    {
      title: "Grief & Loss Workbook",
      price: 19.99,
      compareAtPrice: null,
      shortDescription: "Structured grief processing workbook. Stages of grief exercises, memory preservation, coping strategies, and meaning-making activities.",
      categorySlug: "journals-workbooks",
      averageRating: 4.7,
      downloadCount: 890,
      isFeatured: false,
      tags: ["grief", "loss", "bereavement", "coping"],
    },

    // Meditation & Mindfulness
    {
      title: "Guided Meditation Scripts \u2014 50 Sessions",
      price: 22.99,
      compareAtPrice: null,
      shortDescription: "Professional meditation scripts for therapists and coaches. Body scan, loving-kindness, progressive relaxation, visualization. 5-30 minute sessions.",
      categorySlug: "meditation-mindfulness",
      averageRating: 4.8,
      downloadCount: 1560,
      isFeatured: true,
      tags: ["meditation", "scripts", "body-scan", "relaxation"],
    },
    {
      title: "Mindfulness-Based Stress Reduction (MBSR) Course Kit",
      price: 34.99,
      compareAtPrice: 49.99,
      shortDescription: "8-week MBSR curriculum with facilitator guide, participant handouts, audio scripts, and assessment tools.",
      categorySlug: "meditation-mindfulness",
      averageRating: 4.9,
      downloadCount: 780,
      isFeatured: false,
      tags: ["mbsr", "mindfulness", "stress-reduction", "curriculum"],
    },
    {
      title: "Breathwork Exercise Cards \u2014 Printable Set",
      price: 7.99,
      compareAtPrice: null,
      shortDescription: "30 illustrated breathwork technique cards. Box breathing, 4-7-8, alternate nostril, and more. Print and laminate for your practice.",
      categorySlug: "meditation-mindfulness",
      averageRating: 4.5,
      downloadCount: 4200,
      isFeatured: false,
      tags: ["breathwork", "breathing", "cards", "printable"],
    },

    // Anxiety & Stress
    {
      title: "Panic Attack Recovery Kit \u2014 Digital Download",
      price: 11.99,
      compareAtPrice: null,
      shortDescription: "Grounding exercises, safety plan template, coping cards, and psychoeducation handouts for panic disorder.",
      categorySlug: "anxiety-stress",
      averageRating: 4.7,
      downloadCount: 1890,
      isFeatured: false,
      tags: ["panic", "grounding", "coping", "safety-plan"],
    },
    {
      title: "Social Anxiety Workbook \u2014 Step by Step",
      price: 18.99,
      compareAtPrice: null,
      shortDescription: "Progressive exposure workbook for social anxiety. Includes fear hierarchy builder, cognitive restructuring sheets, and behavioral experiments.",
      categorySlug: "anxiety-stress",
      averageRating: 4.6,
      downloadCount: 1230,
      isFeatured: false,
      tags: ["social-anxiety", "exposure", "cognitive-restructuring"],
    },
    {
      title: "Stress Management Toolkit for Professionals",
      price: 15.99,
      compareAtPrice: null,
      shortDescription: "Workplace stress assessment, burnout prevention strategies, boundary-setting worksheets, and time management templates.",
      categorySlug: "anxiety-stress",
      averageRating: 4.4,
      downloadCount: 2100,
      isFeatured: false,
      tags: ["stress", "burnout", "workplace", "boundaries"],
    },

    // Depression & Mood
    {
      title: "Mood Tracking Journal & Planner",
      price: 8.99,
      compareAtPrice: null,
      shortDescription: "Daily mood tracker with sleep, energy, and activity logs. Weekly mood charts and pattern analysis. Printable PDF.",
      categorySlug: "depression-mood",
      averageRating: 4.5,
      downloadCount: 6800,
      isFeatured: true,
      tags: ["mood-tracking", "journal", "planner", "daily"],
    },
    {
      title: "Behavioral Activation Worksheet Set",
      price: 13.99,
      compareAtPrice: null,
      shortDescription: "Activity scheduling, pleasure/mastery ratings, and values-based action planning worksheets for depression treatment.",
      categorySlug: "depression-mood",
      averageRating: 4.8,
      downloadCount: 920,
      isFeatured: false,
      tags: ["behavioral-activation", "depression", "activity-scheduling"],
    },
    {
      title: "Positive Affirmations Card Deck \u2014 100 Cards",
      price: 6.99,
      compareAtPrice: null,
      shortDescription: "100 evidence-informed affirmation cards. Print, cut, and use daily. Categories: self-worth, resilience, growth, and healing.",
      categorySlug: "depression-mood",
      averageRating: 4.3,
      downloadCount: 7200,
      isFeatured: false,
      tags: ["affirmations", "cards", "self-worth", "printable"],
    },

    // Trauma & PTSD
    {
      title: "Trauma Processing Workbook \u2014 Clinician Edition",
      price: 34.99,
      compareAtPrice: null,
      shortDescription: "Comprehensive trauma workbook for clinical use. Includes safety planning, grounding techniques, narrative processing, and post-traumatic growth exercises.",
      categorySlug: "trauma-ptsd",
      averageRating: 4.9,
      downloadCount: 560,
      isFeatured: false,
      tags: ["trauma", "ptsd", "clinical", "narrative"],
    },
    {
      title: "Grounding Techniques Card Set \u2014 50 Cards",
      price: 9.99,
      compareAtPrice: 14.99,
      shortDescription: "50 printable grounding technique cards using all 5 senses. Perfect for therapy offices, hospitals, and schools.",
      categorySlug: "trauma-ptsd",
      averageRating: 4.7,
      downloadCount: 3400,
      isFeatured: false,
      tags: ["grounding", "5-senses", "cards", "trauma"],
    },
    {
      title: "Inner Child Healing Workbook",
      price: 21.99,
      compareAtPrice: null,
      shortDescription: "Gentle inner child work exercises. Reparenting strategies, letter writing prompts, timeline exercises, and nurturing activities.",
      categorySlug: "trauma-ptsd",
      averageRating: 4.8,
      downloadCount: 1670,
      isFeatured: false,
      tags: ["inner-child", "healing", "reparenting"],
    },

    // Self-Care & Growth
    {
      title: "Self-Care Assessment & Planner \u2014 Annual",
      price: 12.99,
      compareAtPrice: null,
      shortDescription: "Comprehensive self-care assessment across 8 dimensions. Monthly planning templates, habit tracker, and quarterly reviews.",
      categorySlug: "self-care-growth",
      averageRating: 4.6,
      downloadCount: 4500,
      isFeatured: false,
      tags: ["self-care", "planner", "assessment", "habits"],
    },
    {
      title: "Boundaries Workbook \u2014 Learn to Say No",
      price: 15.99,
      compareAtPrice: 24.99,
      shortDescription: "Identify boundary patterns, practice assertive communication, and build healthy relationship boundaries. 40+ exercises.",
      categorySlug: "self-care-growth",
      averageRating: 4.7,
      downloadCount: 2800,
      isFeatured: true,
      tags: ["boundaries", "assertiveness", "communication"],
    },
    {
      title: "Vision Board & Goal Setting Workbook",
      price: 10.99,
      compareAtPrice: null,
      shortDescription: "Digital vision board templates, SMART goal worksheets, quarterly planning, and accountability tracker.",
      categorySlug: "self-care-growth",
      averageRating: 4.4,
      downloadCount: 3100,
      isFeatured: false,
      tags: ["vision-board", "goals", "planning"],
    },

    // Professional Tools
    {
      title: "Therapy Intake Form Bundle \u2014 Editable",
      price: 24.99,
      compareAtPrice: null,
      shortDescription: "Complete intake packet: demographics, informed consent, HIPAA notice, symptom checklist, treatment agreement, and emergency contacts. Editable PDF + Word.",
      categorySlug: "professional-tools",
      averageRating: 4.9,
      downloadCount: 1200,
      isFeatured: false,
      tags: ["intake", "forms", "hipaa", "editable"],
    },
    {
      title: "Session Notes Template \u2014 SOAP & DAP Format",
      price: 11.99,
      compareAtPrice: null,
      shortDescription: "Professional session note templates in SOAP and DAP formats. Editable, HIPAA-compliant. Includes treatment plan template.",
      categorySlug: "professional-tools",
      averageRating: 4.8,
      downloadCount: 2900,
      isFeatured: true,
      tags: ["session-notes", "soap", "dap", "hipaa"],
    },
    {
      title: "Treatment Plan Template Kit",
      price: 19.99,
      compareAtPrice: null,
      shortDescription: "Evidence-based treatment plan templates for anxiety, depression, PTSD, substance use, and more. Measurable goals and objectives included.",
      categorySlug: "professional-tools",
      averageRating: 4.7,
      downloadCount: 1560,
      isFeatured: false,
      tags: ["treatment-plan", "evidence-based", "templates"],
    },

    // Relationship & Social
    {
      title: "Couples Communication Worksheet Set",
      price: 16.99,
      compareAtPrice: null,
      shortDescription: "30 worksheets for couples therapy: active listening exercises, conflict resolution, love language assessment, and weekly check-in templates.",
      categorySlug: "relationship-social",
      averageRating: 4.6,
      downloadCount: 1340,
      isFeatured: false,
      tags: ["couples", "communication", "conflict-resolution"],
    },
    {
      title: "Attachment Style Workbook",
      price: 14.99,
      compareAtPrice: null,
      shortDescription: "Identify your attachment style and develop secure relating patterns. Includes self-assessment, relationship patterns analysis, and healing exercises.",
      categorySlug: "relationship-social",
      averageRating: 4.8,
      downloadCount: 980,
      isFeatured: false,
      tags: ["attachment", "relationships", "secure-attachment"],
    },

    // Children & Teens
    {
      title: "Feelings Identification Worksheets for Kids",
      price: 8.99,
      compareAtPrice: null,
      shortDescription: "Colorful, engaging worksheets helping children ages 5-12 identify and express emotions. Includes feelings wheel, body scan, and coping strategies.",
      categorySlug: "children-teens",
      averageRating: 4.7,
      downloadCount: 4800,
      isFeatured: true,
      tags: ["children", "feelings", "emotions", "worksheets"],
    },
    {
      title: "Teen Anxiety Workbook \u2014 Ages 13-18",
      price: 17.99,
      compareAtPrice: null,
      shortDescription: "Age-appropriate anxiety management workbook for teenagers. Social media boundaries, exam stress, peer pressure, and self-identity exercises.",
      categorySlug: "children-teens",
      averageRating: 4.6,
      downloadCount: 2100,
      isFeatured: false,
      tags: ["teens", "anxiety", "social-media", "adolescent"],
    },
    {
      title: "Child Therapy Activity Bundle \u2014 100 Activities",
      price: 29.99,
      compareAtPrice: 44.99,
      shortDescription: "100 therapeutic activities for child therapists: art therapy, play therapy, sand tray exercises, bibliotherapy suggestions, and printable games.",
      categorySlug: "children-teens",
      averageRating: 4.9,
      downloadCount: 890,
      isFeatured: false,
      tags: ["child-therapy", "activities", "play-therapy", "art-therapy"],
    },
  ];

  const createdProducts: Record<string, string> = {};

  for (const p of productsData) {
    const slug = slugify(p.title);
    const product = await prisma.product.create({
      data: {
        slug,
        title: p.title,
        shortDescription: p.shortDescription,
        description: descriptionJson(p.shortDescription),
        price: priceInCents(p.price),
        compareAtPrice: p.compareAtPrice ? priceInCents(p.compareAtPrice) : null,
        previewImageKey: `products/${slug}/preview.webp`,
        fileKey: `products/${slug}/download.zip`,
        fileName: `${slug}.zip`,
        fileSize: 1024 * 1024 * 2,
        fileType: "application/zip",
        categoryId: catMap[p.categorySlug],
        status: "PUBLISHED",
        isFeatured: p.isFeatured,
        averageRating: p.averageRating,
        reviewCount: Math.floor(p.downloadCount * 0.15),
        downloadCount: p.downloadCount,
        tags: p.tags,
      },
    });
    createdProducts[p.title] = product.id;
  }

  console.log(`Created ${Object.keys(createdProducts).length} products.`);

  // 4. Create bundles
  console.log("Creating bundles...");

  const therapistStarterKit = await prisma.bundle.create({
    data: {
      slug: "therapist-starter-kit",
      title: "Therapist Starter Kit",
      shortDescription: "Everything you need to start or upgrade your therapy practice. Includes CBT worksheets, session note templates, treatment plans, and intake forms.",
      description: descriptionJson("Everything you need to start or upgrade your therapy practice. Includes CBT worksheets, session note templates, treatment plans, and intake forms. Save over 40% compared to buying individually."),
      price: priceInCents(59.99),
      compareAtPrice: priceInCents(104.96),
      previewImageKey: "bundles/therapist-starter-kit/preview.webp",
      isPublished: true,
      isFeatured: true,
    },
  });

  await Promise.all([
    prisma.bundleItem.create({ data: { bundleId: therapistStarterKit.id, productId: createdProducts["CBT Thought Record Worksheet Bundle"] } }),
    prisma.bundleItem.create({ data: { bundleId: therapistStarterKit.id, productId: createdProducts["Session Notes Template \u2014 SOAP & DAP Format"] } }),
    prisma.bundleItem.create({ data: { bundleId: therapistStarterKit.id, productId: createdProducts["Treatment Plan Template Kit"] } }),
    prisma.bundleItem.create({ data: { bundleId: therapistStarterKit.id, productId: createdProducts["Therapy Intake Form Bundle \u2014 Editable"] } }),
  ]);

  const selfHelpCollection = await prisma.bundle.create({
    data: {
      slug: "self-help-essential-collection",
      title: "Self-Help Essential Collection",
      shortDescription: "The ultimate self-help toolkit. Includes the anxiety relief workbook, gratitude journal, self-care planner, and boundaries workbook.",
      description: descriptionJson("The ultimate self-help toolkit. Includes the anxiety relief workbook, gratitude journal, self-care planner, and boundaries workbook. Save over 40% compared to buying individually."),
      price: priceInCents(39.99),
      compareAtPrice: priceInCents(69.96),
      previewImageKey: "bundles/self-help-essential-collection/preview.webp",
      isPublished: true,
      isFeatured: true,
    },
  });

  await Promise.all([
    prisma.bundleItem.create({ data: { bundleId: selfHelpCollection.id, productId: createdProducts["The Anxiety Relief Workbook \u2014 90 Days"] } }),
    prisma.bundleItem.create({ data: { bundleId: selfHelpCollection.id, productId: createdProducts["Gratitude & Mindfulness Journal \u2014 Digital PDF"] } }),
    prisma.bundleItem.create({ data: { bundleId: selfHelpCollection.id, productId: createdProducts["Self-Care Assessment & Planner \u2014 Annual"] } }),
    prisma.bundleItem.create({ data: { bundleId: selfHelpCollection.id, productId: createdProducts["Boundaries Workbook \u2014 Learn to Say No"] } }),
  ]);

  const completeLibrary = await prisma.bundle.create({
    data: {
      slug: "complete-mental-health-library",
      title: "Complete Mental Health Library",
      shortDescription: "Our most comprehensive bundle with 8 top-selling mental health resources. Perfect for building a complete clinical resource library.",
      description: descriptionJson("Our most comprehensive bundle with 8 top-selling mental health resources. Perfect for building a complete clinical resource library. Save over 50% compared to buying individually."),
      price: priceInCents(149.99),
      compareAtPrice: priceInCents(299.99),
      previewImageKey: "bundles/complete-mental-health-library/preview.webp",
      isPublished: true,
      isFeatured: true,
    },
  });

  await Promise.all([
    prisma.bundleItem.create({ data: { bundleId: completeLibrary.id, productId: createdProducts["CBT Thought Record Worksheet Bundle"] } }),
    prisma.bundleItem.create({ data: { bundleId: completeLibrary.id, productId: createdProducts["DBT Skills Training Worksheets \u2014 Complete Set"] } }),
    prisma.bundleItem.create({ data: { bundleId: completeLibrary.id, productId: createdProducts["The Anxiety Relief Workbook \u2014 90 Days"] } }),
    prisma.bundleItem.create({ data: { bundleId: completeLibrary.id, productId: createdProducts["Guided Meditation Scripts \u2014 50 Sessions"] } }),
    prisma.bundleItem.create({ data: { bundleId: completeLibrary.id, productId: createdProducts["Session Notes Template \u2014 SOAP & DAP Format"] } }),
    prisma.bundleItem.create({ data: { bundleId: completeLibrary.id, productId: createdProducts["Treatment Plan Template Kit"] } }),
    prisma.bundleItem.create({ data: { bundleId: completeLibrary.id, productId: createdProducts["Boundaries Workbook \u2014 Learn to Say No"] } }),
    prisma.bundleItem.create({ data: { bundleId: completeLibrary.id, productId: createdProducts["Feelings Identification Worksheets for Kids"] } }),
  ]);

  console.log("Created 3 bundles.");

  // 5. Update admin user email
  console.log("Updating admin user...");
  try {
    await prisma.user.updateMany({
      where: { role: "ADMIN" },
      data: { email: "admin@zivowan.com" },
    });
    console.log("Admin email updated to admin@zivowan.com");
  } catch (e) {
    // If admin user doesn't exist or email already set, create one
    try {
      await prisma.user.upsert({
        where: { email: "admin@zivowan.com" },
        update: { role: "ADMIN" },
        create: {
          email: "admin@zivowan.com",
          name: "Admin",
          role: "ADMIN",
        },
      });
      console.log("Admin user ensured at admin@zivowan.com");
    } catch (e2) {
      console.log("Admin user update skipped:", e2);
    }
  }

  console.log("Mental health marketplace seeding complete!");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
