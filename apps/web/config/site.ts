export const siteConfig = {
  name: "Dusker AI",
  url: "https://dusker.ai",
  title: "Enterprise AI Agent Evaluation & Data",
  description:
    "Dusker AI benchmarks, evaluates, tunes, and monitors enterprise AI agents, and builds the verified datasets behind them.",
  contact: {
    email: "info@dusker.ai",
    emailHref: "mailto:info@dusker.ai",
    location: "Jaipur, Rajasthan, IN",
  },
  socialLinks: [
    {
      id: "x",
      label: "X",
      href: "https://x.com/DuskerAI",
    },
    {
      id: "github",
      label: "GitHub",
      href: "https://github.com/DuskerAI",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      href: "https://linkedin.com/company/dusker-ai",
    },
  ],
  footerNavigation: [
    {
      title: "Explore",
      links: [
        { label: "Solutions", href: "/solutions" },
        { label: "Experts", href: "/experts" },
        { label: "Talk to us", href: "/talk-to-us" },
      ],
    },
    {
      title: "Learn",
      links: [
        { label: "Datasets", href: "/datasets" },
        { label: "Research", href: "/research" },
        { label: "Benchmarks", href: "/research#benchmarks" },
        { label: "Blog", href: "/blogs" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "/company/about" },
        { label: "Careers", href: "/company/careers" },
        { label: "Contact", href: "/company/contact" },
      ],
    },
  ],
} as const;
