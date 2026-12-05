import { CONTACT_SOCIALS } from "./contact";

/**
 * Navigation and Link Constants
 * Central source of truth for header and footer navigation structures.
 */

export const NAV_ITEMS = [
  { href: "#services", label: "Services" },
  { href: "/portfolio", label: "Work" },
  { href: "#testimonials", label: "Clients" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

export const FOOTER_SECTIONS = [
  {
    title: "Services",
    links: [
      { label: "All Services", href: "/#services" },
      { label: "Web Development", href: "/services/web-development" },
      { label: "Mobile Development", href: "/services/mobile-development" },
      { label: "UI/UX Design", href: "/services/ui-ux-design" },
      { label: "AI Automation", href: "/services/ai-automation" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Portfolio", href: "/portfolio" },
      { label: "Projects", href: "/#projects" },
      { label: "How We Work", href: "/#how-we-work" },
      { label: "Pricing", href: "/#pricing" },
      { label: "Team", href: "/#team" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Testimonials", href: "/#testimonials" },
      { label: "FAQ", href: "/#faq" },
      { label: "Contact", href: "/#contact" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms of Service", href: "/terms-of-service" },
    ],
  },
];

export const FOOTER_SOCIAL_LINKS = CONTACT_SOCIALS;
