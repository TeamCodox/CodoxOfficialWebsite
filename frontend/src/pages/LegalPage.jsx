import React from "react";
import LegalContent from "../components/legal/components/LegalContent";
import LegalHero from "../components/legal/components/LegalHero";
import SiteFooter from "../components/sections/SiteFooter";
import { LEGAL_DOCUMENTS } from "../constants/legal";

export default function LegalPage({ docKey = "privacy" }) {
  const documentData = LEGAL_DOCUMENTS[docKey] || LEGAL_DOCUMENTS.privacy;

  return (
    <main
      className="min-h-screen bg-black text-on-surface"
      style={{ fontFamily: '"Hanken Grotesk", sans-serif' }}
    >
      <LegalHero metadata={documentData.metadata} />
      <LegalContent documentData={documentData} />
      <SiteFooter />
    </main>
  );
}
