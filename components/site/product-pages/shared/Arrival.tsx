import type { ReactElement } from "react";
import Link from "next/link";
import { ProductPicture } from "../ProductPicture";
import { SiteDrawing, type SiteDrawingName } from "./SiteDrawing";
import { illustrationStyle } from "../style";

interface AgentIllustration {
  readonly icon: SiteDrawingName;
  readonly name: string;
  readonly text: string;
  readonly mark: { readonly left: number; readonly top: number; readonly width: number };
}

const AGENTS: readonly AgentIllustration[] = [
  {
    icon: "claude",
    name: "Claude",
    text: "Add your Claude key. It writes, researches and plans.",
    mark: { left: 24.8, top: 64.66, width: 8.8 },
  },
  {
    icon: "chatgpt",
    name: "ChatGPT",
    text: "Add your OpenAI key once and the whole team can hand it work.",
    mark: { left: 37.25, top: 64.4, width: 8.5 },
  },
  {
    icon: "gemini",
    name: "Gemini",
    text: "Add your Google key. It reads the files you share with it.",
    mark: { left: 49.8, top: 64.4, width: 8.9 },
  },
  {
    icon: "customAgent",
    name: "Your own agent",
    text: "Built one yourself? It asks for what it needs and you allow it.",
    mark: { left: 62.15, top: 64.9, width: 8.5 },
  },
  {
    icon: "dina",
    name: "Dina and the crew",
    text: "At their desks on day one: Dina, Atlas, Nova, Forge and Sage.",
    mark: { left: 75.25, top: 68.4, width: 8.8 },
  },
];

const TOOLS: readonly (readonly [SiteDrawingName, string])[] = [
  ["slack", "Slack"],
  ["github", "GitHub"],
  ["notion", "Notion"],
  ["figma", "Figma"],
  ["googleDrive", "Google Drive"],
  ["gmail", "Gmail"],
  ["googleCalendar", "Google Calendar"],
  ["linear", "Linear"],
  ["jira", "Jira"],
  ["hubspot", "HubSpot"],
  ["zendesk", "Zendesk"],
  ["stripe", "Stripe"],
  ["shopify", "Shopify"],
  ["airtable", "Airtable"],
];

function ArrivalPicture(): ReactElement {
  return (
    <div className="row5">
      <ProductPicture
        file="arrive.webp"
        width={2000}
        height={1125}
        alt="Two people applaud as five clay agents arrive, each holding a round sign"
      />
      {AGENTS.map(({ icon, mark }, index) => (
        <span
          className="dsc"
          key={icon}
          style={illustrationStyle({
            "--k": index,
            left: `${String(mark.left)}%`,
            top: `${String(mark.top)}%`,
            width: `${String(mark.width)}%`,
          })}
        >
          <SiteDrawing name={icon} />
        </span>
      ))}
    </div>
  );
}

function AgentDescriptions(): ReactElement {
  return (
    <ul className="who5">
      {AGENTS.map(({ icon, name, text }) => (
        <li key={icon}>
          <i>
            <SiteDrawing name={icon} />
          </i>
          <h3>{name}</h3>
          <p>{text}</p>
        </li>
      ))}
    </ul>
  );
}

function AgentTools(): ReactElement {
  return (
    <div className="tools">
      <p>They work in the tools you already use</p>
      <ul>
        {TOOLS.map(([icon, label]) => (
          <li key={icon}>
            <SiteDrawing name={icon} />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Arrival(): ReactElement {
  return (
    <section className="arr pan" id="arr">
      <div className="hd">
        <h2>Bring all your AI agents into your company</h2>
        <p className="lead">
          Each one gets a desk, a job and a limit you set. They work next to your people, where everyone can
          see it.
        </p>
      </div>
      <ArrivalPicture />
      <AgentDescriptions />
      <Link className="b" href="/start">
        Connect your agents
      </Link>
      <AgentTools />
    </section>
  );
}
