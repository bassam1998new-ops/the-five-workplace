import type { HelpGuide } from "../resources/content";

export const officeSoundGuide: HelpGuide = {
  path: "/help/office-sound",
  topic: "Office and calls",
  cardTitle: "Who can hear me in the office?",
  summary: "Understand nearby sound, rooms, Focus and what to check if your voice does not get through.",
  title: "Who can hear me in the office?",
  seoTitle: "Understand office sound and microphone access | The Five Workplace",
  description:
    "How nearby sound, room access and Focus are planned to work in Workplace, with practical microphone checks.",
  picture: {
    file: "big.webp",
    width: 2400,
    height: 1350,
    alt: "An illustrated virtual office with people and meeting rooms",
  },
  colour: "#CBE9D3",
  introduction: [
    "The office is designed for the little conversations that happen when people work near each other. Walking over to someone and joining a meeting are different ways to talk.",
    "This guide explains the planned Workplace experience during beta. It is not a claim that every calling feature is available today.",
  ],
  sections: [
    {
      anchor: "nearby-sound",
      title: "Nearby sound",
      paragraphs: [
        "In the office design, sound follows distance. Close, Normal and Far describe how far a person hears. The Nearby panel and the line showing whether others can hear you are more useful than guessing from the picture of the floor.",
        "A room is also a place to meet. Before talking about a private matter, check who is in the room and who can hear you. Do not treat distance, quiet or an empty-looking floor as a privacy guarantee.",
      ],
    },
    {
      anchor: "focus-and-rooms",
      title: "Focus is not a locked door",
      paragraphs: [
        "Available, Focus and Away describe a person's availability. In the planned design, In a call follows the call itself, and Focus lets ordinary alerts wait.",
        "A locked room is different: someone outside can ask to come in. A knock can include a short note, and someone inside can answer it. A status is not a change to who may enter a room.",
      ],
      checklist: {
        columns: ["Situation", "What to check"],
        rows: [
          ["A quick hello", "Who is nearby, and whether you are open to talking."],
          ["A private conversation", "Who can enter the room and who is there."],
          ["A stretch of quiet work", "Your own availability and interruption agreement."],
        ],
      },
    },
    {
      anchor: "microphone-checks",
      title: "If the microphone does not work",
      paragraphs: [
        "A blocked microphone is different from a quiet office. If your device or browser shows a permission warning, start there. Workplace's planned call flow includes a device check and an option to go on without the microphone or camera.",
      ],
      items: [
        "Check whether you intended your microphone to be muted. Only turn it on when you are ready to speak.",
        "If the browser or device blocked the microphone, review its permission for the site or app. Do not grant microphone access to an unrelated site.",
        "Check that another app is not using an unavailable device, and make sure the person's voice is not being sent to a disconnected headset.",
        "If you still cannot talk, use a message rather than repeatedly connecting and disconnecting.",
      ],
    },
  ],
  related: [
    { href: "/office", label: "Explore the office" },
    { href: "/help/meeting-access", label: "Understand meeting invitations" },
  ],
};

export const meetingAccessGuide: HelpGuide = {
  path: "/help/meeting-access",
  topic: "Office and calls",
  cardTitle: "A meeting link is not a company invitation",
  summary: "Know what a visitor needs for a call and why that is different from joining a company.",
  title: "A meeting link is not a company invitation.",
  seoTitle: "Meeting links and company invitations | The Five Workplace",
  description:
    "Understand the difference between joining a Workplace meeting and taking part in a company's workspace.",
  picture: {
    file: "a-help.webp",
    width: 1800,
    height: 1013,
    alt: "An illustrated visitor being welcomed at a help desk",
  },
  colour: "#EFC4AE",
  introduction: [
    "A customer may need to join a meeting without becoming part of your team. A new colleague may need ongoing company access. Those are two different invitations.",
    "This guide describes the planned beta experience and the meeting-only visitor boundary. It does not grant access, create an account or promise a live invitation flow.",
  ],
  sections: [
    {
      anchor: "meeting-or-membership",
      title: "Choose the right kind of invitation",
      paragraphs: [
        "An outside participant who follows a meeting link is a visitor to that meeting, not a member of the company. A company invitation is a separate decision about ongoing access to Workplace.",
        "For a shared project, decide whether the person actually needs company access. Do not invite someone to the company just because they need to attend one meeting.",
      ],
      checklist: {
        columns: ["Example", "What they need"],
        rows: [
          ["A customer joining a review", "A link for that meeting."],
          [
            "A new colleague starting work",
            "A company invitation through the appropriate authorised person.",
          ],
          [
            "A contractor turning up to one call",
            "Meeting participation, not company membership just for the call.",
          ],
        ],
      },
    },
    {
      anchor: "before-you-share",
      title: "Before you share a meeting link",
      items: [
        "Choose the actual meeting and where it will take place.",
        "Send the link only to the people you mean to invite.",
        "Check that the material you intend to show is appropriate for those visitors.",
        "Keep unrelated company information out of the call and anything you share on screen.",
      ],
      paragraphs: [
        "The meeting design shows who is inside and checks microphone and camera before joining. Check that it is the right meeting before entering or speaking.",
      ],
    },
    {
      anchor: "access-problems",
      title: "If someone cannot get in",
      paragraphs: [
        "Check the intended meeting, the invitation and whether the host knows that person is joining. Do not share your login, a verification code or another person's invitation just to get someone through a door.",
        "If the person needs ongoing access rather than a single meeting, ask the appropriate company administrator to review that need. A meeting link cannot settle questions about company roles, billing or other product access.",
      ],
    },
  ],
  related: [
    { href: "/teams", label: "Explore teams" },
    { href: "/help/office-sound", label: "Read about office sound and Focus" },
  ],
};

export const agentReviewsGuide: HelpGuide = {
  path: "/help/agent-reviews",
  topic: "Dina and agents",
  cardTitle: "What should I check before approving an agent's work?",
  summary: "Review what was made, where it will go, and whether the task needs a correction.",
  title: "Check an agent's work before you say yes.",
  seoTitle: "Reviewing and approving AI agent work | The Five Workplace",
  description:
    "A Workplace help guide to reviewing completed agent work, checking exact recipients and asking for a correction.",
  picture: {
    file: "eve.webp",
    width: 2400,
    height: 1350,
    alt: "An illustrated AI assistant in a shared workspace",
  },
  colour: "#F3CF76",
  introduction: [
    "Giving an agent a task and approving its result are different decisions. A finished draft can still need a correction, and permission to write something is not permission to send it.",
    "The review steps below describe Workplace's planned beta experience, not a claim about which agent connections or approval actions are available today.",
  ],
  sections: [
    {
      anchor: "needs-you",
      title: "Work that needs you",
      paragraphs: [
        "The agent review design puts finished work in Needs you. The person who gave the task can approve it or send it back with a reason. Look at the result itself, not only a message saying the work is finished.",
        "Compare it with the original request: the scope, evidence, actual changes and anything left unresolved. If the task was to prepare a draft, a draft may be the whole result.",
      ],
    },
    {
      anchor: "before-anything-leaves",
      title: "Before anything leaves the company",
      paragraphs: [
        "The planned review shows the actual text or file and who will see it before asking for a person's yes. It is not enough to approve a title if you have not checked the contents and destination.",
      ],
      items: [
        "Read what will leave, including relevant attachments.",
        "Check every recipient or destination.",
        "Ask whether the intended audience should see all of that information.",
        "If something is wrong or uncertain, ask for a correction before approving.",
      ],
    },
    {
      anchor: "permissions-and-corrections",
      title: "A review is not a new permission",
      paragraphs: [
        "Connected agents are designed to work within the access of their person. Reviewing one result does not turn a connected agent into a company administrator or give it a wider source of information.",
        "If work returns with missing evidence, state what needs to change. Review the corrected result rather than assuming that a previous yes applies to a new file, recipient or action. The planned approval flow leaves a record of each yes.",
      ],
    },
  ],
  related: [
    { href: "/agents", label: "Explore agents and reviews" },
    { href: "/dina", label: "Explore Dina" },
    { href: "/resources/ai-agent-task-brief", label: "Write a clear task brief first" },
  ],
};

export const helpGuides = [officeSoundGuide, meetingAccessGuide, agentReviewsGuide] as const;
export const HELP_GUIDE_PATHS = helpGuides.map(({ path }) => path);
