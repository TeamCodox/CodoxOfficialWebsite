import HeroSection from "@/components/sections/HeroSection";
import ServicesSection from "@/components/sections/ServicesSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import TeamSection from "@/components/sections/TeamSection";
import PricingSection from "@/components/sections/PricingSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import WorkflowSection from "@/components/sections/WorkflowSection";
import FaqSection from "@/components/sections/FaqSection";
import ContactSection from "@/components/sections/ContactSection";
import SiteFooter from "@/components/sections/SiteFooter";
import { FAQS } from "@/constants/faqs";
import { createMetadata, getFaqSchema, serializeJsonLd } from "@/lib/seo";

export const metadata = createMetadata({
  path: "/",
});

export default function HomePage() {
  const faqSchema = getFaqSchema(FAQS);

  return (
    <main className="min-h-screen bg-black text-on-surface">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
      />
      <HeroSection />
      <ServicesSection />
      <ProjectsSection />
      <TeamSection />
      <PricingSection />
      <TestimonialsSection />
      <WorkflowSection />
      <FaqSection />
      <ContactSection />
      <SiteFooter />
    </main>
  );
}
