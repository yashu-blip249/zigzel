export function generateProductSchema(product: {
  title: string;
  description: string;
  price: number;
  slug: string;
  previewImageKey: string;
  averageRating: number;
  reviewCount: number;
  status: string;
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://zigzel.vercel.app";
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.previewImageKey,
    url: `${siteUrl}/shop/${product.slug}`,
    offers: {
      "@type": "Offer",
      price: (product.price / 100).toFixed(2),
      priceCurrency: "USD",
      availability: product.status === "PUBLISHED"
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
    ...(product.reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.averageRating.toFixed(1),
            reviewCount: product.reviewCount,
          },
        }
      : {}),
  };
}

export function generateBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function generateOrganizationSchema() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://zigzel.vercel.app";
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Zigzel",
    url: siteUrl,
    logo: `${siteUrl}/logo.png`,
    description: "Print-on-Demand Marketplace — Custom T-Shirts, Mugs, Posters, Phone Cases, Stickers, 3D Designs & More",
    sameAs: [],
  };
}

export function generateWebSiteSchema() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://zigzel.vercel.app";
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Zigzel",
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/shop?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function generateFAQSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function generateCollectionSchema(name: string, description: string, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url,
  };
}
