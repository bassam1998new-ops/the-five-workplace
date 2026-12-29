// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Help from "../../../app/(site)/help/page";
import OfficeSound, { metadata as sound } from "../../../app/(site)/help/office-sound/page";
import MeetingAccess, { metadata as meeting } from "../../../app/(site)/help/meeting-access/page";
import AgentReviews, { metadata as reviews } from "../../../app/(site)/help/agent-reviews/page";
import { HELP_GUIDE_PATHS } from "../../../components/site/help/content";
import { SITE_PATHS } from "../../../components/site/product-pages/additional/site-routes";
import { RESOURCE_PATHS } from "../../../components/site/resources/content";

const documentOf = (markup: string): Document => new DOMParser().parseFromString(markup, "text/html");

const pages = [
  { Page: OfficeSound, meta: sound, path: "/help/office-sound", title: "Who can hear me in the office?" },
  {
    Page: MeetingAccess,
    meta: meeting,
    path: "/help/meeting-access",
    title: "A meeting link is not a company invitation.",
  },
  {
    Page: AgentReviews,
    meta: reviews,
    path: "/help/agent-reviews",
    title: "Check an agent's work before you say yes.",
  },
] as const;

const knownPaths = new Set<string>([...SITE_PATHS, ...RESOURCE_PATHS, ...HELP_GUIDE_PATHS]);

describe("the additional Help guides", () => {
  it.each(pages)("renders a complete read-only $path with working section links", ({ Page, meta, title }) => {
    const doc = documentOf(renderToStaticMarkup(<Page />));
    expect(doc.querySelectorAll("main")).toHaveLength(1);
    expect(doc.querySelectorAll("main h1")).toHaveLength(1);
    expect(doc.querySelector("main h1")?.textContent).toBe(title);
    expect(meta.robots).toEqual({ index: false, follow: false });
    expect(meta.description).toBeTruthy();
    expect(doc.querySelector("main header")?.textContent).not.toContain("planned beta");
    expect(doc.querySelectorAll("main form, main input, main button")).toHaveLength(0);
    expect(doc.querySelector("main img")?.getAttribute("alt")).toBeTruthy();
    expect(doc.querySelector('nav[aria-label="Help"] a[href="/help"]')).not.toBeNull();
    expect(doc.querySelector('nav[aria-label="Read next"] a[href="/help"]')).not.toBeNull();

    const links = [...doc.querySelectorAll('nav[aria-label="On this page"] a[href]')];
    expect(links).toHaveLength(3);
    const anchors = links.map((link) => link.getAttribute("href") ?? "");
    expect(new Set(anchors).size).toBe(3);
    for (const [index, anchor] of anchors.entries()) {
      expect(anchor).toMatch(/^#[a-z-]+$/u);
      expect(doc.querySelectorAll(anchor)).toHaveLength(1);
      expect(doc.querySelector(`${anchor} h2`)?.textContent).toBe(links[index]?.textContent);
    }
    const externalLinks = [...doc.querySelectorAll("main a[href]")]
      .map((link) => link.getAttribute("href") ?? "")
      .filter((href) => !href.startsWith("#"));
    expect(externalLinks.every((href) => knownPaths.has(href))).toBe(true);
  });

  it("keeps the nineteen frozen paths and four earlier resource paths separate", () => {
    expect(SITE_PATHS).toHaveLength(19);
    expect(RESOURCE_PATHS).toHaveLength(4);
    expect(HELP_GUIDE_PATHS).toEqual(pages.map(({ path }) => path));
    expect(knownPaths.size).toBe(26);
    expect(new Set(pages.map(({ meta }) => meta.title)).size).toBe(3);
    expect(new Set(pages.map(({ meta }) => meta.description)).size).toBe(3);
  });

  it("exposes every article from Help while preserving search of the frozen answers", () => {
    render(<Help />);
    const nav = screen.getByRole("navigation", { name: "Help guides" });
    for (const { path } of pages) {
      expect(nav.querySelectorAll(`a[href="${path}"]`)).toHaveLength(1);
    }
    const input = screen.getByRole("searchbox", { name: "Search the answers" });
    fireEvent.change(input, { target: { value: "call Free" } });
    expect(screen.getByText("How many people fit in a call?")).toBeTruthy();
    expect(screen.queryByText("How do I leave?")).toBeNull();
    fireEvent.change(input, { target: { value: "zzzzzzz" } });
    expect(screen.getByText(/No answer with those words/u)).toBeTruthy();
    expect(nav.querySelectorAll("a")).toHaveLength(4);
    expect(nav.querySelectorAll('a[href="/workplace-hr"]')).toHaveLength(1);
    fireEvent.change(input, { target: { value: "" } });
    expect(screen.getByText("How do I leave?")).toBeTruthy();
  });
});

describe("the additional Help guide boundaries", () => {
  it("distinguishes nearby sound, Focus and room access, with actionable microphone checks", () => {
    const doc = documentOf(renderToStaticMarkup(<OfficeSound />));
    expect(doc.querySelector("#nearby-sound")?.textContent).toContain("Close, Normal and Far");
    expect(doc.querySelector("#focus-and-rooms")?.textContent).toContain(
      "A status is not a change to who may enter a room.",
    );
    expect(doc.querySelectorAll("#microphone-checks li")).toHaveLength(4);
    expect(doc.querySelector("#microphone-checks")?.textContent).toContain(
      "Do not grant microphone access to an unrelated site.",
    );
  });

  it("keeps a meeting visitor out of company membership and never asks for a login or code", () => {
    const doc = documentOf(renderToStaticMarkup(<MeetingAccess />));
    expect(doc.querySelector("#meeting-or-membership")?.textContent).toContain("not the company");
    expect(doc.querySelector("#meeting-or-membership")?.textContent).toContain(
      "A link to an explicitly shared item is for that item.",
    );
    expect(doc.querySelectorAll("#meeting-or-membership tbody tr")).toHaveLength(3);
    expect(doc.querySelector("#access-problems")?.textContent).toContain(
      "Do not share your login, a verification code",
    );
  });

  it("requires an actual output and destination review without granting broader permissions", () => {
    const doc = documentOf(renderToStaticMarkup(<AgentReviews />));
    expect(doc.querySelector("#needs-you")?.textContent).toContain("send it back with a reason");
    expect(doc.querySelectorAll("#before-anything-leaves li")).toHaveLength(4);
    expect(doc.querySelector("#before-anything-leaves")?.textContent).toContain(
      "Check every recipient or destination.",
    );
    expect(doc.querySelector("#permissions-and-corrections")?.textContent).toContain(
      "does not turn a connected agent into a company administrator",
    );
    expect(doc.querySelector('a[href="/resources/ai-agent-task-brief"]')).not.toBeNull();
  });
});
