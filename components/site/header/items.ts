interface NavLink {
  readonly label: string;
  readonly href: string;
}

interface MenuPicture {
  readonly src: string;
  readonly width: number;
  readonly height: number;
}

interface ProductCard {
  readonly title: string;
  readonly description: string;
  readonly href: string;
  readonly colour: string;
  readonly picture: MenuPicture;
}

export interface SuiteProduct {
  readonly title: string;
  readonly description: string;
  readonly href: string;
  readonly external: boolean;
  readonly current: boolean;
  readonly soon: boolean;
  readonly colour: string;
  readonly picture: MenuPicture;
}

const SIGN_IN_LINK: NavLink = { label: "Sign in", href: "/signin" };

const MAIN_LINKS: readonly NavLink[] = [
  { label: "Teams", href: "/teams" },
  { label: "Prices", href: "/prices" },
  { label: "Compare", href: "/compare" },
  { label: "Help", href: "/help" },
];

export const TOP_LINKS: readonly NavLink[] = [...MAIN_LINKS, SIGN_IN_LINK];

export const PRODUCT_CARDS: readonly ProductCard[] = [
  {
    title: "Office",
    description: "Rooms, calls and who is free",
    href: "/office",
    colour: "#F3CF76",
    picture: { src: "/site/media/big.webp", width: 2400, height: 1350 },
  },
  {
    title: "Chat",
    description: "Messages that turn into work",
    href: "/chat",
    colour: "#CBE9D3",
    picture: { src: "/site/media/a-chat.webp", width: 1800, height: 1013 },
  },
  {
    title: "Work",
    description: "Projects, calendar and time",
    href: "/work",
    colour: "#EFC4AE",
    picture: { src: "/site/media/a-work.webp", width: 1800, height: 1013 },
  },
  {
    title: "Dina",
    description: "Notes and follow-up",
    href: "/dina",
    colour: "#B3CEE2",
    picture: { src: "/site/media/dina.webp", width: 1920, height: 1080 },
  },
  {
    title: "Agents",
    description: "Work that gets done overnight",
    href: "/agents",
    colour: "#D3CDF0",
    picture: { src: "/site/media/eve.webp", width: 2400, height: 1350 },
  },
  {
    title: "Reports",
    description: "How the week went and what to do",
    href: "/reports",
    colour: "#F3CF76",
    picture: { src: "/site/media/a-reports.webp", width: 1800, height: 1013 },
  },
  {
    title: "Phone apps",
    description: "The office in your pocket",
    href: "/apps",
    colour: "#EFC4AE",
    picture: { src: "/site/media/phone.webp", width: 1920, height: 1080 },
  },
  {
    title: "Security",
    description: "You decide who sees what",
    href: "/security",
    colour: "#D3CDF0",
    picture: { src: "/site/media/a-safe.webp", width: 1800, height: 1013 },
  },
];

export const PHONE_LINKS: readonly NavLink[] = [
  ...MAIN_LINKS,
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  SIGN_IN_LINK,
];

export const SUITE_PRODUCTS: readonly SuiteProduct[] = [
  {
    title: "The Five HR",
    description: "Hire, pay and look after your people.",
    href: "https://thefive.space",
    external: true,
    current: false,
    soon: false,
    colour: "#B3CEE2",
    picture: { src: "/site/media/x-hr.webp", width: 900, height: 563 },
  },
  {
    title: "The Five Workplace",
    description: "One office for your people and AI agents.",
    href: "/",
    external: false,
    current: true,
    soon: false,
    colour: "#F3CF76",
    picture: { src: "/site/media/big.webp", width: 2400, height: 1350 },
  },
  {
    title: "The Five Finance",
    description: "Know what you earn, spend and keep.",
    href: "/contact#finance",
    external: false,
    current: false,
    soon: true,
    colour: "#CBE9D3",
    picture: { src: "/site/media/x-fin.webp", width: 900, height: 563 },
  },
  {
    title: "The Five Sales",
    description: "Turn first calls into signed deals.",
    href: "/contact#sales",
    external: false,
    current: false,
    soon: true,
    colour: "#EFC4AE",
    picture: { src: "/site/media/x-sales.webp", width: 900, height: 563 },
  },
];
