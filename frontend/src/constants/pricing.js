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
    features: [
      "Basic Predictive Analytics",
      "Automated Workflows",
      "Standard NLP",
      "Real-Time Data Analysis",
    ],
    highlighted: false,
    badge: null,
    getStartedHref: "#contact",
    examplesHref: "#projects",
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
    features: [
      "Advanced Predictive Analytics",
      "Automated Workflows",
      "Enhanced NLP",
      "Priority Email Support",
    ],
    highlighted: true,
    badge: "Most Common",
    getStartedHref: "#contact",
    examplesHref: "#projects",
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
    features: [
      "Comprehensive Analytics",
      "Premium NLP",
      "Fully Customizable Dashboards",
      "24/7 Dedicated Support",
    ],
    highlighted: false,
    badge: null,
    getStartedHref: "#contact",
    examplesHref: "#projects",
  },
];
