import LegalContent from "@/components/legal/components/LegalContent";
import LegalHero from "@/components/legal/components/LegalHero";
import SiteFooter from "@/components/sections/SiteFooter";
import { LEGAL_DOCUMENTS } from "@/constants/legal";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Terms of Service",
  description: LEGAL_DOCUMENTS.terms.metadata.subtitle,
  path: "/terms-of-service",
});

export default function TermsOfServicePage() {
  const documentData = LEGAL_DOCUMENTS.terms;

  return (
    <main
      className="min-h-screen bg-black text-on-surface"
      style={{ fontFamily: 'var(--font-hanken-grotesk), "Hanken Grotesk", sans-serif' }}
    >
      <LegalHero metadata={documentData.metadata} />
      <LegalContent documentData={documentData} />
      <SiteFooter />
    </main>
  );
}
