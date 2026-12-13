const GH = "https://github.com/Polityra/Polityra-CMS";

export interface SiteLink {
  label: string;
  href: string;
  description?: string;
  external?: boolean;
}

export const productLinks: SiteLink[] = [
  { label: "Features", href: "/features", description: "Everything the studio can do today" },
  { label: "AI creation", href: "/features#create", description: "From a prompt to a first draft" },
  { label: "Source and ownership", href: "/features#own", description: "Export code, GitHub, your hosting" },
  { label: "Changelog", href: `${GH}/blob/main/CHANGELOG.md`, description: "What changed and when", external: true },
];

export const solutionLinks: SiteLink[] = [
  { label: "Website creation", href: "/features#create", description: "Business sites, portfolios, landing pages" },
  { label: "Application development", href: "/features#build", description: "React and Node.js projects" },
  { label: "Business websites", href: "/features#business", description: "Launch on your own domain" },
];

export const resourceLinks: SiteLink[] = [
  { label: "Documentation", href: GH, description: "Setup and architecture", external: true },
  { label: "FAQ", href: "/faq", description: "Answers to common questions" },
  { label: "Support", href: "/contact", description: "Reach the team" },
  { label: "Contribute", href: `${GH}/blob/main/CONTRIBUTING.md`, description: "Help build the studio", external: true },
];

export const communityLink: SiteLink = {
  label: "Community",
  href: "https://github.com/Polityra",
  external: true,
};

export const footerColumns: { title: string; links: SiteLink[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Studio", href: "/signup" },
      { label: "Features", href: "/features" },
      { label: "Pricing", href: "/pricing" },
      { label: "Changelog", href: `${GH}/blob/main/CHANGELOG.md`, external: true },
    ],
  },
  {
    title: "Solutions",
    links: solutionLinks.map(({ label, href }) => ({ label, href })),
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: GH, external: true },
      { label: "FAQ", href: "/faq" },
      { label: "Support", href: "/contact" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "GitHub", href: "https://github.com/Polityra", external: true },
      { label: "Issues", href: `${GH}/issues`, external: true },
      { label: "Contribute", href: `${GH}/blob/main/CONTRIBUTING.md`, external: true },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Cookies", href: "/cookies" },
    ],
  },
];
