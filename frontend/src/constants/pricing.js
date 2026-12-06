import { PROJECTS } from "./projects";

const projectByNumber = Object.fromEntries(PROJECTS.map((p) => [p.number, p]));

const buildSampleProjects = (items) =>
  items.map(({ number, label }) => {
    const project = projectByNumber[number];
    return {
      title: label || project.title,
      fullTitle: project.title,
      category: project.category,
      image: project.image,
      link: project.link,
    };
  });

/**
 * Transparent Pricing Plans and Tiers.
 */
export const PRICING_PLANS = [
  {
    number: "01",
    currency: "₹",
    price: "4,999",
    plus: true,
    period: "/ Project",
    title: "Starter",
    description:
      "Everything you need to cover your basic requirements without unnecessary extras.",
    featuresLabel: "Core Features",
    tierTag: "Foundation",
    features: [
      "Up to 3 Website Pages",
      "Clean & Professional Design",
      "Fully Responsive Design (Mobile, Tablet & Desktop)",
      "Contact Form",
      "WhatsApp Chat Integration",
      "Google Maps integration",
      "Basic SEO setup",
      "2 Rounds of Design Revisions",
      "Website Deployment",
      "15 Days of Post-Launch Bug-Fix Support",
    ],
    highlighted: false,
    badge: null,
    getStartedHref: "#contact",
    examplesHref: "#projects",
    sampleProjects: buildSampleProjects([
      { number: "06", label: "Yash Kalantri" },
      { number: "05", label: "Laddha Developers" },
    ]),
  },
  {
    number: "02",
    currency: "₹",
    price: "14,999",
    plus: false,
    period: "/ project",
    title: "Pro",
    description:
      "An advanced solution for those who need more features, flexibility, and capabilities.",
    featuresLabel: "Advanced Features",
    tierTag: "Growth",
    features: [
      "Includes All Starter Features",
      "Up to 8 Website Pages",
      "Custom UI/UX Design",
      "Basic CMS Integration",
      "Analytics Integration",
      "Basic E-commerce Development",
      "Basic database integration (where applicable)",
      "Google Search Console Setup",
      "3 Rounds of Design Revisions",
      "30 Days of Post-Launch Bug-Fix Support",
    ],
    highlighted: true,
    badge: "Most Common",
    getStartedHref: "#contact",
    examplesHref: "#projects",
    sampleProjects: buildSampleProjects([
      { number: "03", label: "Mundada Polychem" },
      { number: "04", label: "Dhananjay Ent." },
      { number: "02", label: "Kookies Factory" },
    ]),
  },
  {
    number: "03",
    currency: "",
    price: "Quote",
    plus: false,
    period: "/ bespoke",
    title: "Enterprise",
    description:
      "A tailored approach for businesses with unique needs and complex requirements.",
    featuresLabel: "Full Suite",
    tierTag: "Bespoke",
    features: [
      "Includes all Pro Features",
      "Custom Number of Pages",
      "Custom Web Application Development",
      "Fully Tailored Website Design",
      "Advanced Functionality & custom modules",
      "E-commerce & Online Payment Integration",
      "Booking & Appointment Systems",
      "User Authentication & Management",
      "Third-Party API Integrations",
      "Custom Backend Development",
      "Custom Database Integration",
      "Admin Dashboards & Management Panels",
      "AI Chatbot with Custom Knowledge Base",
      "AI API Integration",
      "Custom Maintenance Plans",
      "Custom Revision & Support Arrangements",
    ],
    highlighted: false,
    badge: null,
    getStartedHref: "#contact",
    examplesHref: "#projects",
    sampleProjects: buildSampleProjects([
      { number: "01", label: "UrbanPlek" },
    ]),
  },
];

/**
 * Plan comparison data. `values` follow the order of PRICING_PLANS
 * (Starter, Pro, Enterprise). true = included, false = not included, string = shown as text.
 */
export const COMPARISON_ROWS = [
  { feature: "Number of Website Pages", values: ["1-3", "Up to 8", "Custom"] },
  { feature: "Additional Page", values: ["Paid", "Paid", "As quoted"] },
  { feature: "Custom UI / UX Design", values: ["Basic", "Custom", "Fully Custom"] },
  { feature: "Mobile & Tablet Responsiveness", values: [true, true, true] },
  { feature: "Contact Form Integration", values: [true, true, true] },
  { feature: "WhatsApp Integration", values: [true, true, true] },
  { feature: "Advanced Forms", values: [false, true, true] },
  { feature: "E-commerce Development", values: [false, "Basic", true] },
  { feature: "Content Management System (CMS)", values: [false, "Limited", true] },
  { feature: "Analytics Integration", values: [false, "Basic", true] },
  { feature: "SEO Setup", values: [true, true, true] },
  { feature: "Google Search Console Setup", values: [false, true, true] },
  { feature: "API Integration", values: [false, "Add-on", true] },
  { feature: "Payment Gateway Integration", values: [false, "Add-on", true] },
  { feature: "Custom Functionality", values: [false, "Limited", true] },
  { feature: "Custom API Development", values: [false, "Limited", true] },
  { feature: "Custom Backend Development", values: [false, "Limited", true] },
  { feature: "AI Chatbot with Custom Knowledge Base", values: [false, "Add-on", true] },
  { feature: "AI API Integration", values: [false, "Add-on", true] },
  { feature: "Dedicated Technical Support", values: [false, false, true] },
];
