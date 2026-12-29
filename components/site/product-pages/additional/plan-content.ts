// Approved frozen marketing copy, shared by Home and Prices. This is display copy, not billing policy.
export const PLANS = [
  {
    // eslint-disable-next-line no-restricted-syntax -- Owner-approved frozen beta marketing display copy, not a plan setting.
    name: "Free",
    amount: "$0",
    lines: ["with no end date"],
    benefits: [
      "The full core Workplace product",
      "Calls for up to 4 people",
      "200 Dina credits a month",
      "5 meeting notes to try",
    ],
    action: "Start free",
    href: "/start",
    gradient: "linear-gradient(137deg,#34D399 0%,#C8F5DC 45%,#A3E635 100%)",
  },
  {
    // eslint-disable-next-line no-restricted-syntax -- Owner-approved frozen beta marketing display copy, not a plan setting.
    name: "Team",
    amount: "$179",
    lines: ["a month for up to 50 people", "$149 a month if you pay yearly"],
    benefits: [
      "Everything in Free",
      "Calls for any number of people",
      "150 Dina credits for each person",
      "2 hours of meeting notes",
    ],
    action: "Choose Team",
    href: "/start",
    gradient: "linear-gradient(137deg,#FB7185 0%,#FFD0C2 45%,#FDBA74 100%)",
  },
  {
    // eslint-disable-next-line no-restricted-syntax -- Owner-approved frozen beta marketing display copy, not a plan setting.
    name: "Pro",
    amount: "$599",
    lines: ["a month for up to 150 people", "$499 a month if you pay yearly"],
    benefits: [
      "Everything in Team",
      "Call recordings, soon",
      "Company sign-in (SSO)",
      "Audit log and faster help",
      "5 hours of meeting notes",
    ],
    action: "Choose Pro",
    href: "/start",
    gradient: "linear-gradient(137deg,#8B7CF6 0%,#E0D7FF 45%,#C084FC 100%)",
  },
  {
    // eslint-disable-next-line no-restricted-syntax -- Owner-approved frozen beta marketing display copy, not a plan setting.
    name: "Business",
    amount: "Let’s talk",
    lines: ["for more than 150 people"],
    benefits: ["Everything in Pro", "A price for your company", "15 hours of meeting notes"],
    action: "Contact us",
    href: "/contact",
    gradient: "linear-gradient(137deg,#38BDF8 0%,#BAE6FD 45%,#06B6D4 100%)",
  },
] as const;

export const PLAN_TABLE = {
  // eslint-disable-next-line no-restricted-syntax -- Owner-approved frozen beta marketing display copy, not a plan setting.
  columns: ["Feature", "Free", "Team", "Pro", "Business"],
  rows: [
    ["People", "20", "50", "150", "More than 150"],
    ["People in one call", "4", "Any number", "Any number", "Any number"],
    ["Price a month", "$0", "$179, or $149 paid yearly", "$599, or $499 paid yearly", "Let’s talk"],
    ["Dina credits each month", "200 in total", "150 a person", "150 a person", "150 a person"],
    ["Meeting notes each month", "5 notes to try", "2 hours", "5 hours", "15 hours"],
    ["Call recordings", "No", "No", "Soon", "Soon"],
    ["Company sign-in (SSO)", "No", "No", "Yes", "Yes"],
    ["Audit log", "No", "No", "Yes", "Yes"],
    ["Contract or invoice", "No", "No", "No", "Yes"],
    ["Help moving over", "No", "No", "No", "Yes"],
    ["Office, chat, work, reports, agents and phone apps", "Yes", "Yes", "Yes", "Yes"],
  ],
} as const;

export const PLAN_QUESTIONS = [
  {
    question: "What happens when we outgrow Free?",
    answer:
      "When you reach a Free limit, the owner reviews the available plans before deciding whether to upgrade.",
  },
  {
    question: "What if we use all our credits?",
    answer:
      "Review your available credits before AI work starts. An authorised billing person can add credits, and your plan shows when monthly credits renew.",
  },
  {
    question: "Can we go back to Free?",
    answer:
      "Yes. Downgrades take effect at the next bill. The owner reviews what changes and chooses who keeps a place if needed before confirming.",
  },
  {
    question: "Do guests count?",
    answer:
      "A guest is someone using a link to a meeting or an explicitly shared item, not a member of the company. A sharing link does not give a company member seat.",
  },
] as const;
