// The canonical paths and existing approved metadata for the public Workplace site.
export const WORKPLACE_ORIGIN = "https://workplace.thefive.space";

interface MarketingCopy {
  readonly title: string;
  readonly description: string;
  readonly group: "frozen" | "resource" | "help" | "solution" | "partner";
}

const MARKETING_ROUTES = {
  "/": {
    title: "The Five Workplace: virtual office for teams and AI agents",
    description:
      "A virtual office where your team and your AI agents work side by side. Rooms, calls, chat, projects and reports in one place. Start free.",
    group: "frozen",
  },
  "/office": {
    title: "Virtual office with rooms and calls | The Five Workplace",
    description:
      "See who is free, walk to their desk and talk. Rooms, calls, screen sharing and meeting links in one virtual office.",
    group: "frozen",
  },
  "/chat": {
    title: "Team chat that turns messages into tasks | The Five Workplace",
    description:
      "Make a task, a decision, a reminder or a call from any message. Team chat that lives in the same office as your projects.",
    group: "frozen",
  },
  "/work": {
    title: "Projects, calendar and timesheets | The Five Workplace",
    description:
      "Write a task the way you would say it and the person, day and project fall into place. Projects, calendar and hours on one page.",
    group: "frozen",
  },
  "/dina": {
    title: "Dina, the AI assistant for your team | The Five Workplace",
    description:
      "Dina writes meeting notes for participants, answers from the work you may access and prepares follow-up. Nothing is sent until a person approves.",
    group: "frozen",
  },
  "/agents": {
    title: "AI agents for your team: Claude, ChatGPT, Gemini | The Five Workplace",
    description:
      "Choose AI agents for your office and set what they can see and do. Each agent has a desk, a job and a limit.",
    group: "frozen",
  },
  "/reports": {
    title: "Team reports in plain words | The Five Workplace",
    description:
      "Read how the week went in plain sentences, ask a question and act on the answer on the same line.",
    group: "frozen",
  },
  "/apps": {
    title: "Virtual office app for iPhone and Android | The Five Workplace",
    description:
      "Approve an agent’s work, join a call or walk to a room with one hand. The whole office on your phone.",
    group: "frozen",
  },
  "/prices": {
    title: "Prices: one price for the whole company | The Five Workplace",
    description:
      "Start free. Team is $179 a month and Pro is $599 a month for the whole company, not for each person. Less if you pay yearly.",
    group: "frozen",
  },
  "/compare": {
    title: "The Five Workplace, Gather and SoWork compared",
    description:
      "Compare the prices of three virtual offices by company size, with the free plans and first paid plans side by side.",
    group: "frozen",
  },
  "/teams": {
    title: "Virtual office for agencies, product and support teams | The Five Workplace",
    description:
      "How agencies, product teams, support teams and companies in several cities set up their office in The Five Workplace.",
    group: "frozen",
  },
  "/security": {
    title: "Security, roles and access | The Five Workplace",
    description:
      "Decide who comes in, what they see and what they can change. Company roles, shared links, agent limits, sign-in and data export.",
    group: "frozen",
  },
  "/about": {
    title: "About The Five",
    description:
      "The Five makes Workplace, HR and Finance as one set of products, so small companies need fewer tools.",
    group: "frozen",
  },
  "/help": {
    title: "Help and answers | The Five Workplace",
    description:
      "Answers about getting started, the office and calls, Dina and AI agents, and paying for The Five Workplace.",
    group: "frozen",
  },
  "/contact": {
    title: "Contact us | The Five Workplace",
    description: "Ask a question, talk about a bigger team or tell us what is not working. A person answers.",
    group: "frozen",
  },
  "/privacy": {
    title: "Privacy | The Five Workplace",
    description: "What The Five Workplace keeps, who sees it, how long it stays and how to have it deleted.",
    group: "frozen",
  },
  "/terms": {
    title: "Terms | The Five Workplace",
    description: "The terms for using The Five Workplace: accounts, plans, credits and closing an office.",
    group: "frozen",
  },
  "/start": {
    title: "Open your office free | The Five Workplace",
    description:
      "Set up your virtual office with a company name, a plan and the people you choose to invite.",
    group: "frozen",
  },
  "/signin": {
    title: "Sign in | The Five Workplace",
    description: "Sign in to your office with your Five account and personal or work email.",
    group: "frozen",
  },
  "/resources": {
    title: "Practical workplace guides | The Five Workplace",
    description:
      "Practical guides for planning a virtual office, handing over work and giving AI agents clear tasks.",
    group: "resource",
  },
  "/resources/virtual-office-checklist": {
    title: "How to plan a virtual office for a hybrid team | The Five Workplace",
    description:
      "A practical checklist for creating a virtual office that supports focused work, quick conversations and a hybrid team’s working hours.",
    group: "resource",
  },
  "/resources/team-handover-template": {
    title: "A team handover template that keeps work moving | The Five Workplace",
    description:
      "A short, copyable handover format with a worked example: current state, decision, owner, deadline, source and open questions.",
    group: "resource",
  },
  "/resources/ai-agent-task-brief": {
    title: "How to write a clear AI agent task brief | The Five Workplace",
    description:
      "A practical task-brief template for delegating research and routine work to an AI agent, with safe limits, evidence and human review.",
    group: "resource",
  },
  "/help/office-sound": {
    title: "Understand office sound and microphone access | The Five Workplace",
    description:
      "Understand nearby sound, room access and Focus in Workplace, with practical microphone checks.",
    group: "help",
  },
  "/help/meeting-access": {
    title: "Meeting links and company invitations | The Five Workplace",
    description:
      "Understand meeting links, explicitly shared items and the difference between sharing a link and joining a company.",
    group: "help",
  },
  "/help/agent-reviews": {
    title: "Reviewing and approving AI agent work | The Five Workplace",
    description:
      "A Workplace help guide to reviewing completed agent work, checking exact recipients and asking for a correction.",
    group: "help",
  },
  "/solutions/distributed-teams": {
    title: "Workplace for distributed teams | The Five Workplace",
    description:
      "A fictional day for a team across cities, illustrating Workplace's virtual office, local-time calendar and shared work.",
    group: "solution",
  },
  "/solutions/product-teams": {
    title: "Workplace for product teams | The Five Workplace",
    description:
      "A fictional product delivery story showing Workplace conversations, task ownership, blocked work and reviewer decisions.",
    group: "solution",
  },
  "/solutions/support-teams": {
    title: "Workplace for support teams | The Five Workplace",
    description:
      "A fictional support team uses a shared conversation, source-aware Dina help and human review of drafted replies.",
    group: "solution",
  },
  "/workplace-hr": {
    title: "The Five Workplace and The Five HR | One account, separate products",
    description:
      "Bring people together in Workplace and manage employment in The Five HR. One Five account, separate products, company access and billing.",
    group: "partner",
  },
} as const satisfies Record<`/${string}`, MarketingCopy>;

export type MarketingPath = keyof typeof MARKETING_ROUTES;
export const MARKETING_PATHS: readonly string[] = Object.keys(MARKETING_ROUTES);
export const SITE_PATHS: readonly string[] = Object.entries(MARKETING_ROUTES)
  .filter(([, copy]) => copy.group === "frozen")
  .map(([path]) => path);

export const PRIVATE_SITE_PATHS = ["/api", "/wp", "/signin", "/start"] as const;

export function isPrivateSitePath(path: string): boolean {
  return PRIVATE_SITE_PATHS.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export const PUBLIC_MARKETING_PATHS: readonly string[] = MARKETING_PATHS.filter(
  (path) => !isPrivateSitePath(path),
);

export function isPublicMarketingPath(path: string): boolean {
  return PUBLIC_MARKETING_PATHS.includes(path);
}

interface SiteRouteFacts extends MarketingCopy {
  readonly path: string;
  readonly canonical: string;
  readonly robots: { readonly index: boolean; readonly follow: boolean };
}

const PRIVATE_ROBOTS = { index: false, follow: false };
// Public marketing remains crawlable but noindexed under the existing beta policy.
const PUBLIC_ROBOTS = { index: false, follow: false };

function routeFacts(path: string, copy: MarketingCopy): SiteRouteFacts {
  return {
    ...copy,
    path,
    canonical: new URL(path, WORKPLACE_ORIGIN).href,
    robots: isPrivateSitePath(path) ? PRIVATE_ROBOTS : PUBLIC_ROBOTS,
  };
}

export function marketingRoute(path: MarketingPath): SiteRouteFacts {
  return routeFacts(path, MARKETING_ROUTES[path]);
}

export function allMarketingRoutes(): readonly SiteRouteFacts[] {
  return Object.entries(MARKETING_ROUTES).map(([path, copy]) => routeFacts(path, copy));
}

export function indexableMarketingUrls(routes = allMarketingRoutes()): string[] {
  return routes
    .filter((route) => isPublicMarketingPath(route.path) && route.robots.index)
    .map(({ canonical }) => canonical);
}

export function marketingLlmsText(): string {
  const links = allMarketingRoutes()
    .filter((route) => isPublicMarketingPath(route.path))
    .map(({ title, canonical }) => `- [${title}](${canonical})`);
  return [
    "# The Five Workplace",
    "",
    "> A virtual office, team conversations, meetings, projects and AI agents. Workplace is a separate product from The Five HR, with one Five account and separate product access.",
    "",
    "## Public pages",
    "",
    ...links,
    "",
  ].join("\n");
}
