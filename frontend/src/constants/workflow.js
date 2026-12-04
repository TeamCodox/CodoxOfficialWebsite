import {
  Code2,
  Compass,
  PencilRuler,
  Rocket,
  ShieldCheck,
} from "lucide-react";

/**
 * 5-Step Strategic Delivery Workflow.
 */
export const WORKFLOW = [
  {
    number: "01",
    icon: Compass,
    code: "// workflow.discovery()",
    title: "Discovery & Strategy",
    description:
      "We learn about your vision, goals, and users, then turn every insight into a clear and focused roadmap.",
  },
  {
    number: "02",
    icon: PencilRuler,
    code: "// workflow.design()",
    title: "Creative Design",
    description:
      "We shape a look that earns trust at first glance, and you guide every choice.",
  },
  {
    number: "03",
    icon: Code2,
    code: "// workflow.development()",
    title: "Agile Development",
    description:
      "Watch your screens turn into a real, working product, with updates along the way so you're never left guessing.",
  },
  {
    number: "04",
    icon: ShieldCheck,
    code: "// workflow.testing()",
    title: "Quality Assurance",
    description:
      "Customers decide in seconds. We make sure those seconds show your business at its absolute best.",
  },
  {
    number: "05",
    icon: Rocket,
    code: "// workflow.launch()",
    title: "Launch & Optimize",
    description:
      "We don't hand over the keys and vanish. We're with you before, during, and after launch.",
  },
];
