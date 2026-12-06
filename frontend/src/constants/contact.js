import { Mail } from "lucide-react";
import { FaInstagram, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";

/**
 * Contact Section and Social Connectivity data.
 */

export const CONTACT_INFO = {
  badge: "say hello",
  title: "Let's Build Together",
  description: "Got an idea, a question, or just a rough thought? Tell us, we'd love to hear it.",
  gridTitle: "Join the Grid",
  gridDescription: "Follow along for our latest work and honest tips, or just drop us a message. We'd love to hear from you.",
  headquarters: {
    label: "Based In",
    location: "Bengaluru, Karnataka, India",
  },
};

export const CONTACT_SOCIALS = [
  {
    name: "X",
    href: "https://x.com/codoxofficial",
    icon: FaXTwitter,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/codoxofficial/home/",
    icon: FaLinkedinIn,
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/codoxofficial/",
    icon: FaInstagram,
  },
  {
    name: "Email",
    href: "mailto:codoxofficial@gmail.com",
    icon: Mail,
  },
];
