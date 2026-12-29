// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import Apps, { metadata as appsMetadata } from "../../../app/(site)/apps/page";
import Agents, { metadata as agentsMetadata } from "../../../app/(site)/agents/page";
import Chat, { metadata as chatMetadata } from "../../../app/(site)/chat/page";
import Dina, { metadata as dinaMetadata } from "../../../app/(site)/dina/page";
import Office, { metadata as officeMetadata } from "../../../app/(site)/office/page";
import Home, { metadata as homeMetadata } from "../../../app/(site)/page";
import Reports, { metadata as reportsMetadata } from "../../../app/(site)/reports/page";
import Work, { metadata as workMetadata } from "../../../app/(site)/work/page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

const PAGES = [
  { name: "index", build: Home, meta: homeMetadata },
  { name: "office", build: Office, meta: officeMetadata },
  { name: "chat", build: Chat, meta: chatMetadata },
  { name: "work", build: Work, meta: workMetadata },
  { name: "dina", build: Dina, meta: dinaMetadata },
  { name: "agents", build: Agents, meta: agentsMetadata },
  { name: "reports", build: Reports, meta: reportsMetadata },
  { name: "apps", build: Apps, meta: appsMetadata },
] as const;

function documentFor(markup: string): Document {
  return new DOMParser().parseFromString(markup, "text/html");
}

function built(Page: () => ReactElement): Document {
  return documentFor(renderToStaticMarkup(<Page />));
}

function frozen(name: string): Document {
  return documentFor(readFileSync(`prototype/marketing/${name}.html`, "utf8"));
}

function headings(document: Document): string[] {
  return [...document.querySelectorAll("main h1, main h2, main h3")].map((node) => node.textContent.trim());
}

it.each(PAGES)("renders the $name title and all frozen headings on the server", ({ build, name, meta }) => {
  const source = frozen(name);
  const result = built(build);
  const corrections: Readonly<Record<string, string>> = {
    Free: "Available",
    "In a meeting": "In a call",
    Guests: "Shared links",
    "Your week fills in its own hours": "Start with suggested hours",
    "Teams from HR": "Your Workplace team",
    "Ask her anything about the company": "Ask about the work you can see",
  };
  const original = headings(source).map((heading) =>
    ["office", "work", "dina"].includes(name) ? (corrections[heading] ?? heading) : heading,
  );
  const actual = headings(result).filter(
    (heading) => name !== "reports" || !heading.includes("16 this week"),
  );
  expect(actual).toEqual(original);
  expect(result.querySelectorAll("main")).toHaveLength(1);
  expect(meta.title).toBe(source.title);
  const descriptions: Readonly<Record<string, string>> = {
    office:
      "See who is free, walk to their desk and talk. Rooms, calls, screen sharing and meeting links in one virtual office.",
    dina: "Dina writes meeting notes for participants, answers from the work you may access and prepares follow-up. Nothing is sent until a person approves.",
    agents:
      "Choose AI agents for your office and set what they can see and do. Each agent has a desk, a job and a limit.",
  };
  expect(meta.description).toBe(
    descriptions[name] ?? source.querySelector('meta[name="description"]')?.getAttribute("content"),
  );
  expect(meta.robots).toEqual({ index: false, follow: false });
});

it("uses the approved plans and does not invent app-store availability", () => {
  const home = built(Home);
  expect([...home.querySelectorAll(".plans .amt")].map((node) => node.textContent)).toEqual([
    "$0",
    "$179",
    "$599",
    "Let’s talk",
  ]);
  const office = built(Office);
  expect(office.body.textContent).toContain("Up to 4 on Free, and any number on the paid plans.");
  const apps = built(Apps);
  expect(
    [...apps.querySelectorAll("a")].some((link) => /apps\.apple\.com|play\.google\.com/u.test(link.href)),
  ).toBe(false);
});

it("gives each real product page its own title and description", () => {
  expect(new Set(PAGES.map(({ meta }) => meta.title)).size).toBe(PAGES.length);
  expect(new Set(PAGES.map(({ meta }) => meta.description)).size).toBe(PAGES.length);
});
