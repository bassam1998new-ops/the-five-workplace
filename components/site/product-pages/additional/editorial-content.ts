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
      "The full product, calls up to 4 people",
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
      "Works with The Five HR and The Five Finance",
      "Not on its price page",
      "Not on its price page",
    ],
  ],
} as const;

export const ROLES_TABLE = {
  columns: ["Action", "Owner", "Admin", "Team lead", "Member", "Guest"],
  rows: [
    ["Use office, chat and work", "Yes", "Yes", "Yes", "Yes", "Only picked places"],
    ["Use Dina", "Yes", "Yes", "Yes", "Yes", "No"],
    ["Invite members", "Yes", "Yes", "Own team", "No", "No"],
    ["Invite guests", "Yes", "Yes", "Own team", "Own places", "No"],
    ["Change company settings", "Yes", "Yes", "No", "No", "No"],
    ["Pay and change the plan", "Yes", "No", "No", "No", "No"],
    ["Turn apps on or off", "Yes", "No", "No", "No", "No"],
    ["Export company data", "Yes", "No", "No", "No", "No"],
  ],
} as const;

export const HELP_GROUPS = [
  {
    title: "Getting started",
    questions: [
      {
        question: "How do I open an office?",
        answer: "Press Start free, name your company and confirm your email. Your office opens at once.",
      },
      {
        question: "How do I invite people?",
        answer:
          "In the planned Workplace setup, people with invite access invite colleagues through Teams. A meeting link is for a meeting, not company membership. People are not added automatically from The Five HR.",
      },
      {
        question: "Can I try it alone first?",
        answer: "Yes. Dina is there from the first minute, and you can invite the team when you are ready.",
      },
    ],
  },
  {
    title: "Office and calls",
    questions: [
      {
        question: "Who can hear me?",
        answer:
          "People standing next to you, and everyone in your room. Their names show in the Nearby panel.",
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
        answer: "The owner opens Settings, then Plan. The new plan starts straight away.",
      },
      {
        question: "I did not get my code",
        answer: "Look in spam, then ask for a new one. Your company may also block unknown senders.",
      },
      {
        question: "How do I leave?",
        answer: "The owner can export the company’s data, then close the office in Settings.",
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
    text: "People in your company, as far as their role allows. Guests see only the places shared with them.",
  },
  {
    title: "Dina and agents",
    text: "They read what the person asking them can read, plus what an owner shares. They do not read private chats of other people.",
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
    text: "The owner can export the company’s data and close the office. Write to us from the contact page to delete a personal account.",
  },
] as const;

export const TERMS_SECTIONS = [
  {
    title: "Your office",
    text: "The person who opens an office is its owner and decides who may join it.",
  },
  {
    title: "Your content",
    text: "What your team writes and uploads belongs to your company.",
  },
  {
    title: "Plans and paying",
    text: "Paid plans are billed each month for the whole company. You can change or stop a plan, and you see what changes before you confirm.",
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
    text: "The owner can close the office at any time and export the data first.",
  },
] as const;
