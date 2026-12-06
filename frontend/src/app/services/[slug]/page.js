import { notFound } from "next/navigation";
import SiteFooter from "@/components/sections/SiteFooter";
import ServiceDetailHero from "@/components/services/ServiceDetailHero";
import ServiceFeatureGrid from "@/components/services/ServiceFeatureGrid";
import ServiceProcess from "@/components/services/ServiceProcess";
import ServiceTechStack from "@/components/services/ServiceTechStack";
import FaqSection from "@/components/sections/FaqSection";
import ContactSection from "@/components/sections/ContactSection";
import { SERVICE_CONTENT, SERVICE_STACK_KEYS } from "@/constants/services";
import {
  createMetadata,
  getBreadcrumbSchema,
  getServiceSchema,
  serializeJsonLd,
} from "@/lib/seo";

export function generateStaticParams() {
  return Object.keys(SERVICE_CONTENT).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const service = SERVICE_CONTENT[slug];
  if (!service) {
    return createMetadata({
      title: "Service Not Found",
      description: "The requested service could not be found.",
      path: `/services/${slug}`,
      noIndex: true,
    });
  }

  const serviceTitle = `${service.title1} ${service.title2}`;
  return createMetadata({
    title: serviceTitle,
    description: service.intro,
    path: `/services/${slug}`,
    keywords: [
      serviceTitle,
      ...(Array.isArray(service.highlights) ? service.highlights : []),
      ...(Array.isArray(service.features)
        ? service.features.map((feature) => feature.title).filter(Boolean)
        : []),
    ],
  });
}

export default async function ServiceDetailPage({ params }) {
  const { slug } = await params;
  const service = SERVICE_CONTENT[slug];

  if (!service) {
    notFound();
  }

  const serviceTitle = `${service.title1} ${service.title2}`;
  const serviceSchema = getServiceSchema(service, slug);
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Services", path: "/#services" },
    { name: serviceTitle, path: `/services/${slug}` },
  ]);

  return (
    <main className="min-h-screen bg-black text-on-surface">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      <ServiceDetailHero service={service} />
      <ServiceFeatureGrid service={service} />
      <ServiceProcess />
      <ServiceTechStack serviceKey={SERVICE_STACK_KEYS[slug]} />
      <FaqSection />
      <ContactSection />
      <SiteFooter />
    </main>
  );
}
