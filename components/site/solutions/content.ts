import type { Picture } from "../product-pages/ProductPicture";

interface StoryStage {
  readonly title: string;
  readonly text: string;
  readonly colour: string;
  readonly picture: Picture;
}

interface StoryFact {
  readonly title: string;
  readonly text: string;
}

export interface TeamSolution {
  readonly path: `/solutions/${string}`;
  readonly link: string;
  readonly title: string;
  readonly lead: string;
  readonly seoTitle: string;
  readonly description: string;
  readonly colour: string;
  readonly picture: Picture;
  readonly stages: readonly [StoryStage, StoryStage, StoryStage];
  readonly facts: readonly [StoryFact, StoryFact, StoryFact];
  readonly related: readonly { readonly href: string; readonly label: string }[];
}

export const distributedTeams: TeamSolution = {
  path: "/solutions/distributed-teams",
  link: "See a distributed team's day",
  title: "Three places. One working day.",
  lead: "One team, not one time zone. A fictional day in Workplace's planned beta experience.",
  seoTitle: "Workplace for distributed teams | The Five Workplace",
  description:
    "A fictional day for a team across cities, illustrating Workplace's planned virtual office, local-time calendar and shared work.",
  colour: "#B3CEE2",
  picture: {
    file: "a-homes.webp",
    width: 1800,
    height: 1013,
    alt: "Five illustrated homes connected to one shared office",
  },
  stages: [
    {
      title: "Morning. Find the people you need.",
      text: "Nour starts at home and needs a quick design answer. Rather than call the whole team, she looks for the people who are available, with a shared floor or a list. In the planned office, Focus is a person's own signal to be left alone. It is not proof that they are not working.",
      colour: "#F3CF76",
      picture: {
        file: "big.webp",
        width: 2400,
        height: 1350,
        alt: "An illustrated office with people at different desks",
      },
    },
    {
      title: "Midday. Agree on a time.",
      text: "The design review involves colleagues in Cairo and Dubai. In the calendar design, an event can have a room and appears in each person's local time. The team chooses a time together and checks people's answers instead of assuming everybody is free.",
      colour: "#D3CDF0",
      picture: {
        file: "s-cal.webp",
        width: 2000,
        height: 1194,
        alt: "The approved Workplace calendar design",
      },
    },
    {
      title: "Later. Leave something to pick up.",
      text: "A colleague starting later needs the result, not another meeting. The team leaves a decision in its conversation and turns the next piece of work into a task with an owner. The planned task and chat design keeps the decision connected to the work that follows.",
      colour: "#CBE9D3",
      picture: {
        file: "a-chat.webp",
        width: 1800,
        height: 1013,
        alt: "An illustrated scene of colleagues communicating",
      },
    },
  ],
  facts: [
    { title: "Availability is a choice", text: "Let people say when they are open to a conversation." },
    { title: "One meeting, local times", text: "Respect different working hours." },
    { title: "A decision can travel", text: "Leave the next person a clear result and next step." },
  ],
  related: [
    { href: "/office", label: "Explore the office" },
    { href: "/work", label: "Explore tasks and the calendar" },
    { href: "/resources/virtual-office-checklist", label: "Plan a virtual office" },
  ],
};

export const productTeams: TeamSolution = {
  path: "/solutions/product-teams",
  link: "See a product team's day",
  title: "From a question to a finished task.",
  lead: "Design and engineering share a decision, a task and a review in this fictional beta preview.",
  seoTitle: "Workplace for product teams | The Five Workplace",
  description:
    "A fictional product delivery story showing the planned Workplace conversation, task ownership, blocked work and reviewer decisions.",
  colour: "#D3CDF0",
  picture: {
    file: "a-work.webp",
    width: 1800,
    height: 1013,
    alt: "An illustrated team workspace with desks and work materials",
  },
  stages: [
    {
      title: "Morning. Make the question specific.",
      text: "Maya and Karim are deciding how a new screen should handle a missing result. They meet, agree what the screen needs to say, and leave the decision with its original conversation. The planned chat design lets a message become a decision or task, instead of burying the answer in another thread.",
      colour: "#B3CEE2",
      picture: {
        file: "a-chat.webp",
        width: 1800,
        height: 1013,
        alt: "An illustrated team conversation",
      },
    },
    {
      title: "Afternoon. Give the work an owner.",
      text: "Karim takes the agreed change and sets a due day. A dependency is still missing, so the work is marked as blocked rather than finished. The planned project board shows the stages and owners, and the task explains what it is waiting for.",
      colour: "#F3CF76",
      picture: {
        file: "s-work.webp",
        width: 2000,
        height: 1194,
        alt: "The approved Workplace work and task design",
      },
    },
    {
      title: "Review. Check the actual result.",
      text: "When the dependency arrives and the change is ready, Karim sends it for review. Maya checks the agreed behavior. In the planned task flow, a task that has a reviewer is not finished by the person submitting it; the reviewer makes that decision.",
      colour: "#CBE9D3",
      picture: {
        file: "s-teams.webp",
        width: 2000,
        height: 1194,
        alt: "The approved Workplace design for teams and their responsibilities",
      },
    },
  ],
  facts: [
    { title: "Start with the decision", text: "The work has context, not just a title." },
    { title: "Blocked is honest", text: "Name the dependency instead of reporting false progress." },
    { title: "Review means something", text: "The right reviewer checks the result before completion." },
  ],
  related: [
    { href: "/chat", label: "Explore shared conversations" },
    { href: "/work", label: "Explore projects and tasks" },
    { href: "/resources/team-handover-template", label: "Prepare a clean handover" },
  ],
};

export const supportTeams: TeamSolution = {
  path: "/solutions/support-teams",
  link: "See a support team's day",
  title: "Leave fewer questions waiting.",
  lead: "Follow a fictional support team from a new question to a checked reply in the planned beta experience.",
  seoTitle: "Workplace for support teams | The Five Workplace",
  description:
    "A fictional support team uses the planned shared conversation, source-aware Dina help and human review of drafted replies.",
  colour: "#CBE9D3",
  picture: {
    file: "a-help.webp",
    width: 1800,
    height: 1013,
    alt: "An illustrated help desk with a visitor receiving a map",
  },
  stages: [
    {
      title: "Morning. Give the question a home.",
      text: "A customer asks when a project will be ready. Leila brings the question to the team's appropriate conversation and asks who has the latest information. The planned shared spaces and tasks give the team a place to record who will follow up, without making the visitor a company member.",
      colour: "#EFC4AE",
      picture: {
        file: "a-chat.webp",
        width: 1800,
        height: 1013,
        alt: "An illustrated scene of a team working through messages",
      },
    },
    {
      title: "Find out. Keep the source.",
      text: "Leila asks Dina to help prepare an answer. The planned assistant reads only what Leila may read and shows where the answer comes from. If the work is still missing a decision, the team needs that decision before making a promise to a customer.",
      colour: "#D3CDF0",
      picture: {
        file: "eve.webp",
        width: 2400,
        height: 1350,
        alt: "An illustrated virtual office with AI agents at work",
      },
    },
    {
      title: "Reply. A person checks what leaves.",
      text: "The draft is ready for Leila to read. The planned agent review shows the actual message or file and who will see it before asking for approval. Leila can request a correction if the answer is wrong. A ready draft is not a sent reply.",
      colour: "#F3CF76",
      picture: {
        file: "a-work.webp",
        width: 1800,
        height: 1013,
        alt: "An illustrated team working together before a decision",
      },
    },
  ],
  facts: [
    { title: "Someone follows up", text: "A question has an owner and a next step." },
    { title: "Keep evidence close", text: "Check the source before making a promise." },
    { title: "People say yes", text: "Review the actual reply and destination before anything leaves." },
  ],
  related: [
    { href: "/dina", label: "Explore Dina" },
    { href: "/agents", label: "Explore agents" },
    { href: "/help/agent-reviews", label: "Understand agent reviews" },
  ],
};

export const SOLUTION_PATHS = [distributedTeams.path, productTeams.path, supportTeams.path] as const;
