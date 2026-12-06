export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://codox.in")
).replace(/\/$/, "");

export const SITE_CONFIG = {
  name: "Codox",
  legalName: "Codox",
  tagline: "Digital Experiences, Web Development & Brand Identity",
  description:
    "Codox is a full-stack digital agency crafting high-performance websites, mobile apps, UI/UX design, admin panels, AI automation, SEO, and brand identities.",
  email: "codoxofficial@gmail.com",
  twitterHandle: "@codoxofficial",
  socials: [
    "https://x.com/codoxofficial",
    "https://www.linkedin.com/company/codoxofficial/home/",
    "https://www.instagram.com/codoxofficial/",
  ],
  keywords: [
    "Codox",
    "web development agency",
    "Next.js development",
    "mobile app development",
    "UI UX design",
    "custom admin panels",
    "SEO services",
    "AI automation",
    "e-commerce development",
    "backend APIs",
    "brand identity design",
    "digital product studio",
  ],
};

/**
 * Builds consistent page-level Next.js Metadata with canonical URL,
 * Open Graph, and Twitter card tags.
 */
export function createMetadata({
  title,
  description = SITE_CONFIG.description,
  path = "/",
  keywords = [],
  noIndex = false,
} = {}) {
  const canonicalPath = path.startsWith("/") ? path : `/${path}`;
  const fullTitle = title ? `${title} — ${SITE_CONFIG.name}` : undefined;

  return {
    ...(title ? { title } : {}),
    description,
    ...(keywords.length > 0
      ? { keywords: [...new Set([...keywords, ...SITE_CONFIG.keywords])] }
      : {}),
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_CONFIG.name,
      url: canonicalPath,
      title: fullTitle || `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
      description,
    },
    twitter: {
      card: "summary_large_image",
      site: SITE_CONFIG.twitterHandle,
      creator: SITE_CONFIG.twitterHandle,
      title: fullTitle || `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
      description,
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}

export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.name,
    url: SITE_URL,
    logo: `${SITE_URL}/favicon.png`,
    email: SITE_CONFIG.email,
    sameAs: SITE_CONFIG.socials,
    description: SITE_CONFIG.description,
  };
}

export function getWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    url: SITE_URL,
    description: SITE_CONFIG.description,
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_URL,
    },
  };
}

export function getFaqSchema(faqs) {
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

export function getBreadcrumbSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path.startsWith("/") ? item.path : `/${item.path}`}`,
    })),
  };
}

export function getServiceSchema(service, slug) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${service.title1} ${service.title2}`,
    description: service.intro,
    url: `${SITE_URL}/services/${slug}`,
    provider: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_URL,
    },
    serviceType: `${service.title1} ${service.title2}`,
  };
}

export function getPortfolioSchema(projects) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Portfolio — Codox",
    description:
      "A hand-picked showcase of digital experiences crafted by Codox.",
    url: `${SITE_URL}/portfolio`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: projects.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: project.title,
        url: project.link,
        description: project.description,
      })),
    },
  };
}

export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
