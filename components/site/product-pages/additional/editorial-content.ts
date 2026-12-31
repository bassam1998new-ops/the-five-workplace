export const COMPANY_SIZE_TABLE = {
  columns: ["Company size", "The Five Workplace", "Gather", "SoWork"],
  rows: [
    // eslint-disable-next-line no-restricted-syntax -- Owner-approved frozen beta marketing display copy, not a plan setting.
    ["15 people", "Free", "$180 a month", "$81 a month"],
    ["50 people", "$149 a month", "$600 a month", "$270 a month"],
    ["150 people", "$499 a month", "$1,800 a month", "$810 a month"],
    ["500 people", "Let’s talk", "$6,000 a month", "$2,700 a month"],
  ],
} as const;

export const COMPARISON_TABLE = {
  columns: ["Topic", "The Five Workplace", "Gather", "SoWork"],
  rows: [
    ["You pay for", "The company", "Each member", "Each member"],
    ["Try it", "Free plan, no end date", "30-day trial", "Free plan, or a 10-day trial of the paid ones"],
    [
      "Free plan",
      "The full core Workplace product, calls up to 4 people",
      "None listed",
      "Up to 10 members, meetings up to 30 minutes",
    ],
    [
      "First paid plan",
      "$149 a month paid yearly, or $179 paid monthly, up to 50 people",
      "$12 a member each month, paid yearly, or $15 paid monthly",
      "$5.40 a member each month, paid yearly",
    ],
    [
      "HR and finance",
      "Separate products, one Five account",
      "Not on its price page",
      "Not on its price page",
    ],
  ],
} as const;

export const ROLES_TABLE = {
  columns: ["Action", "Owner", "Admin", "Team lead", "Member"],
  rows: [
    ["Use office, chat and work", "Yes", "Yes", "Yes", "Yes"],
    ["Use Dina", "Yes", "Yes", "Yes", "Yes"],
    ["Invite members", "Yes", "Yes", "Own team", "No"],
    ["Change company settings", "Yes", "Yes", "No", "No"],
    ["Change or cancel a plan", "Yes", "No", "No", "No"],
    ["Export company data", "Yes", "No", "No", "No"],
  ],
} as const;

export const HELP_GROUPS = [
  {
    title: "Getting started",
    questions: [
      {
        question: "How do I open an office?",
        answer:
          "Choose Start free, name your company and confirm your email. Set up the office and choose who gets access.",
      },
      {
        question: "How do I invite people?",
        answer:
          "If you have permission to invite people, invite colleagues through Teams. Sharing a link to a meeting or an explicitly shared item is not a company invitation. People are not added automatically from The Five HR.",
      },
      {
        question: "Can I try it alone first?",
        answer: "Yes. Start with your office and choose agents and teammates when you are ready.",
      },
    ],
  },
  {
    title: "Office and calls",
    questions: [
      {
        question: "Who can hear me?",
        answer:
          "When your microphone is on, people nearby or in the same room may hear you. Check the Nearby panel and microphone indicator.",
      },
      {
        question: "How do I stop people from interrupting?",
        answer: "Set your status to In focus, or lock the room. People can still knock.",
      },
      {
        question: "How many people fit in a call?",
        answer: "4 on Free. Any number on Team, Pro and Business.",
      },
      {
        question: "How do I change the floor?",
        answer:
          "Open the office, press Edit the floor, and drag rooms and furniture. Press Save when it looks right.",
      },
    ],
  },
  {
    title: "Dina and agents",
    questions: [
      {
        question: "Will Dina send things on her own?",
        answer: "No. She shows you the message or the change and waits for your yes.",
      },
      {
        question: "How do I connect my own agent?",
        answer: "Open Agents, then Toolbox, and press Connect. You choose what it can read and do.",
      },
      {
        question: "What are Dina credits?",
        answer:
          "Dina and the agents use credits when they work. Each plan includes a monthly amount, and you see the cost of a task before it starts.",
      },
      {
        question: "Where do the credits go?",
        answer: "Each result shows what it cost. The month’s total is at the top of the Agents page.",
      },
    ],
  },
  {
    title: "Account and paying",
    questions: [
      {
        question: "How do I change the plan?",
        answer:
          "The owner reviews and confirms plan changes. Upgrades take effect after payment; downgrades and cancellations take effect at the next bill. Authorised billing people can pay.",
      },
      {
        question: "I did not get my code",
        answer: "Look in spam, then ask for a new one. Your company may also block unknown senders.",
      },
      {
        question: "How do I leave?",
        answer:
          "Company owners manage office closure and can export company data, excluding private messages. Each person can export their own data.",
      },
    ],
  },
] as const;

export const PRIVACY_SECTIONS = [
  {
    title: "What we keep",
    text: "Your account details, and what your team puts into the office: messages, tasks, files, bookings, hours and meeting notes.",
  },
  {
    title: "What we use it for",
    text: "To run the product for your company. We do not sell it.",
  },
  {
    title: "Who can see it",
    text: "Company access follows permissions. A shared link is for its specific meeting or explicitly shared item, not company membership or unrelated data.",
  },
  {
    title: "Dina and agents",
    text: "They read only the data the requesting person may access, within the agent’s authorised scope. They do not read other people’s private chats.",
  },
  {
    title: "Activity tracking",
    text: "It is off by default. If your company turns it on, each person is asked first and can see their own data.",
  },
  {
    title: "Recordings and meeting text",
    text: "Everyone in the call can see when a call is recorded or written down. The company chooses how long to keep it.",
  },
  {
    title: "Export and delete",
    text: "Company exports exclude private messages. Each person can export their own data. Personal account deletion is separate from closing a company office.",
  },
] as const;

export const TERMS_SECTIONS = [
  {
    title: "Your office",
    text: "Company ownership and billing permission are separate. Company access follows authorised permissions.",
  },
  {
    title: "Your content",
    text: "What your team writes and uploads belongs to your company.",
  },
  {
    title: "Plans and paying",
    text: "Paid plans are priced for the whole company with monthly or yearly billing, according to the chosen plan. You see what changes before confirming a plan change.",
  },
  {
    title: "Credits",
    text: "Each plan includes a number of Dina credits a month. Tasks show their cost before they start.",
  },
  {
    title: "Work by agents",
    text: "Agents can make mistakes. Check their results before you use them outside the company.",
  },
  {
    title: "Fair use",
    text: "Do not use the office to harm people, break the law or get into other people’s accounts.",
  },
  {
    title: "Closing",
    text: "The owner manages office closure and company export. Company exports exclude private messages.",
  },
] as const;
