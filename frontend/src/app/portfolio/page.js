import PortfolioCta from "@/components/portfolio/PortfolioCta";
import PortfolioHero from "@/components/portfolio/PortfolioHero";
import PortfolioProjects from "@/components/portfolio/PortfolioProjects";
import FaqSection from "@/components/sections/FaqSection";
import ContactSection from "@/components/sections/ContactSection";
import SiteFooter from "@/components/sections/SiteFooter";
import { PROJECTS } from "@/constants/projects";
import {
  createMetadata,
  getBreadcrumbSchema,
  getPortfolioSchema,
  serializeJsonLd,
} from "@/lib/seo";

export const metadata = createMetadata({
  title: "Portfolio",
  description:
    "A hand-picked showcase of the digital experiences, web platforms, and brand identities crafted by Codox for brands ready to lead.",
  path: "/portfolio",
  keywords: ["Codox portfolio", "web design showcase", "case studies", "client projects"],
});

export default function PortfolioPage() {
  const portfolioSchema = getPortfolioSchema(PROJECTS);
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Portfolio", path: "/portfolio" },
  ]);

  return (
    <main className="min-h-screen bg-black text-on-surface">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(portfolioSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      <PortfolioHero />
      <PortfolioProjects />
      <PortfolioCta />
      <FaqSection />
      <ContactSection />
      <SiteFooter />
    </main>
  );
}
