import {
  Bot,
  Code2,
  LayoutDashboard,
  PencilRuler,
  Search,
  Server,
  ShoppingCart,
  Smartphone,
  Wrench,
} from "lucide-react";

/**
 * Primary Services displayed on the Homepage Bento Grid.
 */
export const SERVICES = [
  {
    slug: "web-development",
    number: "01",
    colSpan: "md:col-span-2 lg:col-span-4",
    icon: Code2,
    code: "// services.web()",
    title: "Web Development",
    description:
      "Your website should work as hard as you do. We build ones that do.",
  },
  {
    slug: "mobile-development",
    number: "02",
    colSpan: "lg:col-span-3",
    icon: Smartphone,
    code: "// services.mobile()",
    title: "Mobile Development",
    description:
      "Your idea, in your customers' pockets. Smooth, fast apps that feel native on both platforms.",
  },
  {
    slug: "ui-ux-design",
    number: "03",
    colSpan: "lg:col-span-3",
    icon: PencilRuler,
    code: "// services.ui()",
    title: "UI/UX Design",
    description:
      "Interfaces that feel easy on day one and still feel good on day one hundred.",
  },
  {
    slug: "admin-panel-development",
    number: "04",
    colSpan: "lg:col-span-3",
    icon: LayoutDashboard,
    code: "// services.backend()",
    title: "Admin Panel Dev",
    description:
      "Run your whole business from one screen, without waiting on a developer.",
  },
  {
    slug: "seo-services",
    number: "05",
    colSpan: "lg:col-span-3",
    icon: Search,
    code: "// services.seo()",
    title: "SEO Services",
    description:
      "People already search for what you sell. We make sure they land on your site.",
  },
  {
    slug: "ai-automation",
    number: "06",
    colSpan: "lg:col-span-4",
    icon: Bot,
    code: "// services.ai()",
    title: "AI Automation",
    description:
      "Hand the repetitive work to smart workflows, so your team can spend its time on what actually grows the business.",
  },
  {
    slug: "ecommerce-development",
    number: "07",
    colSpan: "lg:col-span-4",
    icon: ShoppingCart,
    code: "// services.ecommerce()",
    title: "E-commerce Development",
    description:
      "Online stores that help businesses showcase and sell their products.",
  },
  {
    slug: "backend-development-apis",
    number: "08",
    colSpan: "lg:col-span-3",
    icon: Server,
    code: "// services.api()",
    title: "Backend & APIs",
    description:
      "Reliable backend systems and API integrations that connect your applications.",
  },
  {
    slug: "website-maintenance",
    number: "09",
    colSpan: "lg:col-span-3",
    icon: Wrench,
    code: "// services.maintain()",
    title: "Website Maintenance",
    description:
      "Updates, fixes, and monitoring, so your site stays fast, secure, and online.",
  },
];

/**
 * Service Stack Mapping for Detail Pages.
 */
export const SERVICE_STACK_KEYS = {
  "web-development": "webDevelopment",
  "mobile-development": "mobileDevelopment",
  "ui-ux-design": "uiUxDesign",
  "admin-panel-development": "adminPanelDev",
  "seo-services": "seoServices",
  "ai-automation": "aiAutomation",
  "ecommerce-development": "ecommerceDevelopment",
  "backend-development-apis": "backendApis",
  "website-maintenance": "websiteMaintenance",
};

/**
 * Detailed service content for individual service detail pages.
 */
export const SERVICE_CONTENT = {
  "web-development": {
    title1: "Web",
    title2: "Development",
    intro:
      "Clean code meets robust infrastructure. We build scalable products while eliminating technical debt.",
    eyebrow: "Core Service Offering",
    mainlabel: "Performance First",
    main: "High-Performance<br/>Web Engineering",
    maincopy:
      "We craft lightning-fast, secure, and SEO-optimized web applications using Next.js and TypeScript. Our architecture is built for speed and conversion.",
    label2: "Scalability",
    title2b: "Scalable<br/>Architecture",
    copy2:
      "Clean code meets robust infrastructure. We ensure your product scales seamlessly while eliminating technical debt. Our systems are built for growth.",
    label3: "Technical Excellence",
    title3: "Technical<br/>Excellence",
    copy3:
      "Next-Gen Infrastructure engineered for the future. We deliver pixel-perfect precision and industry-leading core web vitals for every project.",
  },
  "mobile-development": {
    title1: "Mobile",
    title2: "Development",
    intro:
      "We build mobile experiences that help people use your product with confidence, wherever they are.",
    eyebrow: "Core Service Offering",
    mainlabel: "Mobile First",
    main: "Mobile Applications<br/>Built for People",
    maincopy:
      "We create intuitive, responsive mobile applications with clear navigation, dependable performance, and useful features across modern devices.",
    label2: "User Experience",
    title2b: "Intuitive<br/>Interactions",
    copy2:
      "Thoughtful screen flows, familiar mobile patterns, and accessible interfaces make everyday tasks easier for your users.",
    label3: "Reliable Delivery",
    title3: "Secure &<br/>Connected",
    copy3:
      "We connect your app to the services it needs while focusing on data protection, stable integrations, and a smooth release process.",
  },
  "ui-ux-design": {
    title1: "UI/UX",
    title2: "Design",
    intro:
      "We turn complex ideas into clear, thoughtful interfaces that help people move through your product with ease.",
    eyebrow: "Product Design",
    mainlabel: "People First",
    main: "Thoughtful UI/UX<br/>Design Systems",
    maincopy:
      "We shape useful digital experiences through user research, clear information structure, and interfaces that connect user needs with business goals.",
    label2: "User Research",
    title2b: "Understand<br/>Your Users",
    copy2:
      "We explore user goals, tasks, and pain points to guide design decisions with evidence and a clear purpose.",
    label3: "Interface Systems",
    title3: "Consistent<br/>Experiences",
    copy3:
      "Reusable components, visual rules, and responsive layouts create a coherent experience across screens and devices.",
  },
  "admin-panel-development": {
    title1: "Admin Panel",
    title2: "Development",
    intro:
      "We build secure, practical admin panels that bring important data, workflows, and controls into one clear workspace.",
    eyebrow: "Business Tools",
    mainlabel: "Operational Clarity",
    main: "Powerful Admin<br/>Panel Development",
    maincopy:
      "We create dashboards and management tools that make business data easier to understand and daily operations easier to run.",
    label2: "Access Control",
    title2b: "Role-Based<br/>Permissions",
    copy2:
      "Structured roles and permissions help teams manage information and actions with the right level of access.",
    label3: "Data Workflows",
    title3: "Clear Data<br/>Management",
    copy3:
      "Dashboards, filters, and well-planned workflows make important information easier to find, review, and act on.",
  },
  "seo-services": {
    title1: "SEO",
    title2: "Services",
    intro:
      "We improve the structure, content, and technical health of your website so the right people can discover your business.",
    eyebrow: "Search Visibility",
    mainlabel: "Search Ready",
    main: "Technical SEO<br/>& Visibility",
    maincopy:
      "We strengthen your website foundations through technical reviews, useful content structure, and improvements that help search engines understand your pages.",
    label2: "Technical SEO",
    title2b: "Healthy Site<br/>Foundations",
    copy2:
      "We review crawlability, indexing, site structure, page speed, and technical issues that can affect discovery.",
    label3: "Content Strategy",
    title3: "Useful<br/>Content",
    copy3:
      "We organize pages around relevant topics, clear answers, and useful connections between your website content.",
  },
  "ai-automation": {
    title1: "AI",
    title2: "Automation",
    intro:
      "We design practical AI workflows that take repetitive tasks off your team's plate and keep your operations moving.",
    eyebrow: "Smart Workflows",
    mainlabel: "Work Smarter",
    main: "AI-Powered<br/>Business Automation",
    maincopy:
      "We build automations and AI assistants that handle routine work such as data entry, follow-ups, and reporting, so your team can focus on higher-value tasks.",
    label2: "Process Automation",
    title2b: "Less Manual<br/>Work",
    copy2:
      "We map your existing workflows and automate the repetitive steps, connecting the tools you already use into one smooth process.",
    label3: "Intelligent Assistants",
    title3: "Smarter<br/>Decisions",
    copy3:
      "Custom AI tools that read, summarize, and respond to your business data help your team find answers and act faster.",
  },
  "ecommerce-development": {
    title1: "E-commerce",
    title2: "Development",
    intro:
      "We build online stores that help businesses showcase and sell their products with a smooth, trustworthy buying experience.",
    eyebrow: "Online Stores",
    mainlabel: "Built to Sell",
    main: "E-commerce Stores<br/>That Convert",
    maincopy:
      "We create fast, easy-to-manage online stores with clear product pages, simple checkout flows, and the features you need to grow your sales.",
    label2: "Shopping Experience",
    title2b: "Effortless<br/>Checkout",
    copy2:
      "Clean product browsing, intuitive carts, and a frictionless checkout help visitors turn into confident customers.",
    label3: "Store Management",
    title3: "Easy to<br/>Manage",
    copy3:
      "Manage products, orders, inventory, and payments from one place, with integrations that keep your store running smoothly.",
  },
  "backend-development-apis": {
    title1: "Backend",
    title2: "& APIs",
    intro:
      "We build reliable backend systems and API integrations that connect your applications and keep your data flowing.",
    eyebrow: "Server Infrastructure",
    mainlabel: "Solid Foundations",
    main: "Reliable Backend<br/>Systems & APIs",
    maincopy:
      "We design secure, well-structured backends and APIs that power your web and mobile apps with dependable performance.",
    label2: "API Integrations",
    title2b: "Connected<br/>Systems",
    copy2:
      "We connect your product with payment gateways, CRMs, third-party services, and internal tools so everything works together.",
    label3: "Security & Scale",
    title3: "Secure &<br/>Scalable",
    copy3:
      "Authentication, data protection, and thoughtful architecture keep your systems safe today and ready to grow tomorrow.",
  },
  "website-maintenance": {
    title1: "Website",
    title2: "Maintenance",
    intro:
      "We keep your website secure, up to date, and running smoothly so you can focus on your business.",
    eyebrow: "Ongoing Support",
    mainlabel: "Always Running",
    main: "Website Care<br/>& Support",
    maincopy:
      "We handle updates, bug fixes, backups, and performance checks so your website stays fast, secure, and available for your customers.",
    label2: "Updates & Security",
    title2b: "Stay Secure<br/>& Updated",
    copy2:
      "Regular updates, security monitoring, and backups protect your site from issues before they affect your visitors.",
    label3: "Ongoing Improvements",
    title3: "Continuous<br/>Support",
    copy3:
      "Content changes, small feature additions, and quick fixes are handled promptly, so your site never falls behind.",
  },
};