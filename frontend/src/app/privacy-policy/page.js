import LegalContent from "@/components/legal/components/LegalContent";
import LegalHero from "@/components/legal/components/LegalHero";
import SiteFooter from "@/components/sections/SiteFooter";
import { LEGAL_DOCUMENTS } from "@/constants/legal";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Privacy Policy",
  description: LEGAL_DOCUMENTS.privacy.metadata.subtitle,
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  const documentData = LEGAL_DOCUMENTS.privacy;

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
