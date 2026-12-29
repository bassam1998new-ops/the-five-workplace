import type { Picture } from "../product-pages/ProductPicture";

interface Field {
  readonly label: string;
  readonly text: string;
}

interface GuideSection {
  readonly anchor?: string;
  readonly title: string;
  readonly paragraphs?: readonly string[];
  readonly items?: readonly string[];
  readonly fields?: readonly Field[];
  readonly checklist?: {
    readonly columns: readonly [string, ...string[]];
    readonly rows: readonly (readonly [string, ...string[]])[];
  };
}

export interface Guide<Path extends string = `/resources/${string}`> {
  readonly path: Path;
  readonly topic: string;
  readonly cardTitle: string;
  readonly summary: string;
  readonly title: string;
  readonly seoTitle: string;
  readonly description: string;
  readonly picture: Picture;
  readonly colour: string;
  readonly introduction: readonly string[];
  readonly sections: readonly GuideSection[];
  readonly related: readonly { readonly href: string; readonly label: string }[];
}

export type HelpGuide = Omit<Guide<`/help/${string}`>, "sections"> & {
  readonly sections: readonly (GuideSection & { readonly anchor: string })[];
};

export const virtualOfficeGuide: Guide = {
  path: "/resources/virtual-office-checklist",
  topic: "Virtual office",
  cardTitle: "Plan a virtual office that people actually use",
  summary:
    "Decide where people meet, how they ask for help and when it is fine to be unavailable. A checklist for a team that wants company without more interruptions.",
  title: "Plan a virtual office people will actually use.",
  seoTitle: "How to plan a virtual office for a hybrid team | The Five Workplace",
  description:
    "A practical checklist for creating a virtual office that supports focused work, quick conversations and a hybrid team’s working hours.",
  picture: {
    file: "big.webp",
    width: 2400,
    height: 1350,
    alt: "An illustrated office with people, desks and meeting spaces",
  },
  colour: "#F3CF76",
  introduction: [
    "A virtual office is more than a picture with desks. It needs a shared set of habits: where people meet, when someone can be interrupted, what happens when someone is away and how decisions survive a conversation.",
    "Before choosing a tool or drawing a floor plan, agree on five things.",
  ],
  sections: [
    {
      title: "1. Start with the work, not the furniture",
      paragraphs: [
        "List the things your team does together in a normal week. For example: quick questions, project reviews, customer calls, focused work and a weekly planning meeting.",
        "Give each recurring activity a clear place or convention. A short question does not need a calendar invitation; a confidential customer discussion does need an appropriate private space. Start with the smallest useful layout. Empty rooms are not a sign of collaboration.",
      ],
    },
    {
      title: "2. Make availability understandable",
      paragraphs: [
        "Someone may be online without being available to talk. Agree how people show that they are open to a quick question, concentrating, or away.",
        "Do not make a green dot a measure of productivity, and do not expect people in a different time zone to answer immediately. Set an ordinary response expectation for urgent and non-urgent questions.",
      ],
    },
    {
      title: "3. Give conversations somewhere to go",
      paragraphs: [
        "Agree what a useful conversation leaves behind. A decision may need a short written summary. A piece of work needs an owner, an outcome and an appropriate deadline. If the conversation is still exploratory, do not turn every sentence into a task.",
        "This is particularly helpful when people join from different locations. Anyone returning later should have a reliable way to find what was decided.",
      ],
    },
    {
      title: "4. Decide what visitors can see",
      paragraphs: [
        "Before sharing a meeting link, agree who is invited and what access they need. Meeting participation is different from company membership. Keep private team information and unrelated work out of a visitor’s reach.",
        "Use the same principle when people leave a project or team: review which access they still need instead of assuming the original invitation lasts forever.",
      ],
    },
    {
      title: "5. Run a small pilot",
      paragraphs: [
        "Try the working agreement with one team for a week. Measure practical outcomes: time spent finding the right person, decisions that needed to be explained again, unnecessary interruptions and handovers that could be completed without another meeting.",
        "Ask the team what made the day easier and what got in the way. A useful virtual office should reduce friction, not add a new attendance ritual.",
      ],
    },
    {
      title: "A five-minute planning checklist",
      checklist: {
        columns: ["Question", "Example agreement"],
        rows: [
          [
            "Where do quick questions go?",
            "The team’s shared area; use a message if someone is concentrating.",
          ],
          ["What deserves a meeting?", "A decision needing several people, not routine status updates."],
          ["What stays after the meeting?", "A short decision, its owner and the next step."],
          ["How do we respect focus?", "State availability; don’t assume an immediate reply."],
          ["What may a visitor access?", "Only the agreed meeting, not the team’s wider workspace."],
        ],
      },
    },
  ],
  related: [
    { href: "/office", label: "Explore the virtual office concept" },
    { href: "/resources/team-handover-template", label: "Read the handover template" },
  ],
};

export const handoverGuide: Guide = {
  path: "/resources/team-handover-template",
  topic: "Teamwork",
  cardTitle: "Leave a handover the next person can use",
  summary:
    "Give someone enough context to carry on, without asking them to read the entire conversation. Includes a handover template and a worked example.",
  title: "Leave a handover the next person can use.",
  seoTitle: "A team handover template that keeps work moving | The Five Workplace",
  description:
    "A short, copyable handover format with a worked example: current state, decision, owner, deadline, source and open questions.",
  picture: {
    file: "a-work.webp",
    width: 1800,
    height: 1013,
    alt: "An illustrated team workspace with desks and work materials",
  },
  colour: "#EFC4AE",
  introduction: [
    "The purpose of a handover is not to describe everything you did. It is to give the next person enough information to continue safely, without guessing or starting the work again.",
    "A long thread is a poor substitute for a clear next step. Use this format when someone finishes a meeting, changes shifts, passes on a customer request or goes on leave.",
  ],
  sections: [
    {
      title: "The template",
      paragraphs: ["Copy this into the place your team uses to manage its work."],
      fields: [
        { label: "Work", text: "What are we trying to achieve?" },
        { label: "Current state", text: "What is finished, what is not finished?" },
        { label: "Decision", text: "What has actually been agreed?" },
        { label: "Next action and owner", text: "Who does what next?" },
        { label: "Time", text: "When is the next action needed, including the time zone if relevant?" },
        { label: "Source", text: "Where is the current document or relevant decision?" },
        { label: "Open question / risk", text: "What must someone not assume?" },
        { label: "Review", text: "Who needs to say yes before this becomes final?" },
      ],
    },
    {
      title: "Leave open questions open",
      paragraphs: [
        "Do not fill a line with a guess just to make the handover look complete. If a decision is pending, say so.",
      ],
    },
    {
      title: "A worked example",
      paragraphs: ["Imagine a fictional design team handing a phone menu over from Maya to Sara."],
      fields: [
        { label: "Work", text: "Update the customer-facing phone menu." },
        {
          label: "Current state",
          text: "The design has been reviewed. The desktop layout is unchanged. Phone testing is still outstanding.",
        },
        {
          label: "Decision",
          text: "Use one clear product menu. No new navigation destinations are approved.",
        },
        { label: "Next action and owner", text: "Sara checks the phone menu and records any issue." },
        { label: "Time", text: "Thursday, before the afternoon review (Cairo time)." },
        { label: "Source", text: "The team’s reviewed design and current work item." },
        { label: "Open question / risk", text: "The menu has not yet been verified with large text." },
        { label: "Review", text: "Maya approves any visual change before it is made final." },
      ],
    },
    {
      title: "Three small rules that make it work",
      paragraphs: [
        "With this handover, Sara does not need to infer the scope from a meeting recording, and the team cannot accidentally mistake an unfinished test for approval.",
      ],
      items: [
        "Separate a decision from a suggestion. If no one decided, leave it open.",
        "Give actions a named owner instead of telling everyone to do something.",
        "Link to the current source rather than pasting lots of private information into a new place.",
      ],
    },
    {
      title: "Try it this week",
      paragraphs: [
        "Agree what counts as a finished handover. In most cases the recipient should be able to answer: what is the result so far, what is my next action, and what do I need to verify?",
        "Try this on one recurring handover this week. If it keeps people from carrying the whole meeting in their head, keep the format.",
      ],
    },
  ],
  related: [
    { href: "/work", label: "Explore the work concept" },
    { href: "/chat", label: "Explore the chat concept" },
    { href: "/resources/ai-agent-task-brief", label: "Read how to brief an AI agent" },
  ],
};

export const agentBriefGuide: Guide = {
  path: "/resources/ai-agent-task-brief",
  topic: "AI agents",
  cardTitle: "Give an AI agent a clear task",
  summary:
    "Describe what you need, which information the task may use, and when a person needs to review the result. Includes a practical task brief.",
  title: "Give an AI agent a clear task.",
  seoTitle: "How to write a clear AI agent task brief | The Five Workplace",
  description:
    "A practical task-brief template for delegating research and routine work to an AI agent, with safe limits, evidence and human review.",
  picture: {
    file: "eve.webp",
    width: 2400,
    height: 1350,
    alt: "An illustrated office with AI agents at work",
  },
  colour: "#D3CDF0",
  introduction: [
    "Delegating to an AI agent is different from asking a quick question. A good task has a defined outcome, a source of truth, an understandable boundary and a point at which a person can judge the result.",
    "The more clearly a task is described, the easier it is to spot whether the agent made useful progress or did work that was never needed.",
  ],
  sections: [
    {
      title: "Start with the result",
      paragraphs: [
        "Tell the agent what a useful final result looks like. “Research suppliers” is ambiguous. “Compare three suppliers using their published product information, and give me a short table with sources” is easier to evaluate.",
      ],
    },
    {
      title: "Decide what information the task may use",
      paragraphs: [
        "Name the allowed sources. A task that needs public pages does not automatically need access to customer emails, company files or private accounts. If the agent cannot find the required source, it should report the missing information rather than invent a value.",
      ],
    },
    {
      title: "Decide what the agent may do",
      paragraphs: [
        "Separate preparing from acting. An agent can often compare options or prepare a message without permission to send it. A task that would spend money, disclose data, change permissions or make an external commitment needs the appropriate person’s approval.",
      ],
    },
    {
      title: "The task-brief template",
      fields: [
        { label: "Outcome", text: "The result I need." },
        { label: "Sources", text: "Where the information may come from." },
        { label: "Scope", text: "What to include and what to leave out." },
        { label: "Actions allowed", text: "What may be done without another decision." },
        { label: "Stop and ask if", text: "The decision or permission the agent cannot make." },
        { label: "Evidence", text: "How I can verify the result." },
        { label: "Reviewer", text: "Who accepts the result and decides the next step." },
      ],
    },
    {
      title: "A worked example",
      paragraphs: ["Imagine comparing suppliers for a fictional project."],
      fields: [
        { label: "Outcome", text: "Compare three suppliers for the project." },
        { label: "Sources", text: "Their public sites and official product documents." },
        { label: "Scope", text: "Product availability, published prices and relevant delivery terms." },
        { label: "Actions allowed", text: "Read public information and prepare a comparison." },
        {
          label: "Stop and ask if",
          text: "A price requires an account, a quotation or contacting someone. Do not send emails or place an order.",
        },
        {
          label: "Evidence",
          text: "Date checked, source links for each fact, and a clear label where information is missing.",
        },
        { label: "Reviewer", text: "The project owner chooses what happens next." },
      ],
    },
    {
      title: "Review the result, not the activity",
      paragraphs: [
        "This brief lets the agent complete useful research while preserving the human decision.",
        "Check the sources and compare the result to the task brief. If the answer has missing evidence or additional work outside the requested scope, ask for a specific correction. If the task is done, stop rather than paying for a longer answer or repeating the same research.",
      ],
    },
  ],
  related: [
    { href: "/agents", label: "Explore the agents concept" },
    { href: "/dina", label: "Explore the Dina concept" },
    { href: "/resources/team-handover-template", label: "Read the handover template" },
  ],
};

export const guides = [virtualOfficeGuide, handoverGuide, agentBriefGuide] as const;

/** New editorial routes are separate from the frozen marketing board inventory. */
export const RESOURCE_PATHS = ["/resources", ...guides.map(({ path }) => path)] as const;
