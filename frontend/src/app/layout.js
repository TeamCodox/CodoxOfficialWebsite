import {
  Aref_Ruqaa_Ink,
  Hanken_Grotesk,
  Playfair_Display,
  Poppins,
} from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import AppShell from "@/components/AppShell";
import {
  SITE_CONFIG,
  SITE_URL,
  getOrganizationSchema,
  getWebSiteSchema,
  serializeJsonLd,
} from "@/lib/seo";

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-hanken-grotesk",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-poppins",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  style: ["italic"],
  weight: ["500", "600"],
  variable: "--font-playfair-display",
});

const arefRuqaaInk = Aref_Ruqaa_Ink({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-aref-ruqaa-ink",
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Codox - Designed For Growth. Built To Last",
    template: `%s — ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  applicationName: SITE_CONFIG.name,
  keywords: SITE_CONFIG.keywords,
  authors: [{ name: SITE_CONFIG.name, url: SITE_URL }],
  creator: SITE_CONFIG.name,
  publisher: SITE_CONFIG.name,
  category: "technology",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE_CONFIG.name,
    url: "/",
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
  },
  twitter: {
    card: "summary_large_image",
    site: SITE_CONFIG.twitterHandle,
    creator: SITE_CONFIG.twitterHandle,
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.png?v=4", type: "image/png" },
      { url: "/favicon.svg?v=4", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.png?v=4",
    apple: "/favicon.png?v=4",
  },
};

export const viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }) {
  const organizationSchema = getOrganizationSchema();
  const webSiteSchema = getWebSiteSchema();

  return (
    <html
      lang="en"
      className={`dark ${hankenGrotesk.variable} ${poppins.variable} ${playfairDisplay.variable} ${arefRuqaaInk.variable}`}
    >
      <body className="min-h-screen bg-black text-on-surface antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(webSiteSchema) }}
        />
        <AppShell>{children}</AppShell>
        <Analytics />
      </body>
    </html>
  );
}
