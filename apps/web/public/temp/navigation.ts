export type NavigationItem = Readonly<{
  label: string;
  href: `/${string}`;
}>;

export type NavigationGroup = Readonly<{
  type: "group";
  id: "explore" | "company";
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
  href: "/talk-to-us",
} as const satisfies NavigationItem;

export const navigation: readonly NavigationEntry[] = [
  {
    type: "link",
    item: { label: "Solutions", href: "/solutions" },
  },
  {
    type: "group",
    id: "explore",
    label: "Explore",
    items: [
      { label: "Datasets", href: "/datasets" },
      { label: "Research", href: "/research#research" },
      { label: "Benchmarks", href: "/research#benchmarks" },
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

export const directNavigation = navigation.flatMap((entry) =>
  entry.type === "link" ? [entry.item] : [],
);

export const navigationGroups = navigation.filter(
  (entry): entry is NavigationGroup => entry.type === "group",
);

export const allNavigationLinks: readonly NavigationItem[] = [
  { label: "Home", href: "/" },
  ...navigation.flatMap((entry) =>
    entry.type === "link" ? [entry.item] : [...entry.items],
  ),
  primaryNavigationAction,
] as const;
