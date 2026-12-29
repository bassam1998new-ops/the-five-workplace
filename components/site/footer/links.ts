interface FooterLink {
  readonly label: string;
  readonly href: string;
}

interface FooterColumn {
  readonly title: string;
  readonly links: readonly FooterLink[];
}

export const COLUMNS: readonly FooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Office", href: "/office" },
      { label: "Chat", href: "/chat" },
      { label: "Work", href: "/work" },
      { label: "Dina", href: "/dina" },
      { label: "Agents", href: "/agents" },
      { label: "Reports", href: "/reports" },
      { label: "Phone apps", href: "/apps" },
    ],
  },
  {
    title: "Plans",
    links: [
      { label: "Prices", href: "/prices" },
      { label: "Teams", href: "/teams" },
      { label: "Compare", href: "/compare" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Answers", href: "/help" },
      { label: "Contact", href: "/contact" },
      { label: "Security", href: "/security" },
      { label: "Resources", href: "/resources" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About The Five", href: "/about" },
      { label: "Sign in", href: "/signin" },
      { label: "Open an office", href: "/start" },
    ],
  },
];

export const LEGAL_LINKS: readonly FooterLink[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];
