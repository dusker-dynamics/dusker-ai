export type NavigationItem = Readonly<{
  label: string;
  href: `/${string}`;
}>;

export type NavigationGroup = Readonly<{
  type: "group";
  id: "solutions" | "explore" | "company";
  label: string;
  items: readonly NavigationItem[];
}>;

export type NavigationEntry =
  | Readonly<{
      type: "link";
      item: NavigationItem;
    }>
  | NavigationGroup;

export const primaryNavigationAction = {
  label: "Talk to us",
  href: "/company/contact",
} as const satisfies NavigationItem;

export const navigation: readonly NavigationEntry[] = [
  {
    type: "group",
    id: "solutions",
    label: "Solutions",
    items: [
      { label: "Agent evaluation", href: "/solutions#evaluation" },
      { label: "Enterprise agents", href: "/solutions#enterprise-agents" },
      { label: "Fine-tuning", href: "/solutions#fine-tuning" },
      { label: "Monitoring", href: "/solutions#monitoring" },
    ],
  },
  {
    type: "group",
    id: "explore",
    label: "Explore",
    items: [
      { label: "Datasets", href: "/datasets" },
      { label: "Benchmarks", href: "/benchmarks" },
      { label: "Research", href: "/research" },
      { label: "Blogs", href: "/blogs" },
    ],
  },
  {
    type: "link",
    item: { label: "Experts", href: "/experts" },
  },
  {
    type: "group",
    id: "company",
    label: "Company",
    items: [
      { label: "About", href: "/company/about" },
      { label: "Careers", href: "/company/careers" },
      { label: "Contact", href: "/company/contact" },
    ],
  },
] as const;
