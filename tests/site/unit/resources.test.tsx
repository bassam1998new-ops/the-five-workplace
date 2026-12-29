// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ResourceIndex, { metadata as resources } from "../../../app/(site)/resources/page";
import OfficeGuide, { metadata as office } from "../../../app/(site)/resources/virtual-office-checklist/page";
import HandoverGuide, {
  metadata as handover,
} from "../../../app/(site)/resources/team-handover-template/page";
import AgentGuide, { metadata as agent } from "../../../app/(site)/resources/ai-agent-task-brief/page";
import { Footer } from "../../../components/site/footer";
import { SITE_PATHS } from "../../../components/site/product-pages/additional/site-routes";
import { RESOURCE_PATHS } from "../../../components/site/resources/content";

const documentOf = (markup: string): Document => new DOMParser().parseFromString(markup, "text/html");

const pages = [
  {
    Page: ResourceIndex,
    path: "/resources",
    meta: resources,
    title: "Small changes for a better working day.",
  },
  {
    Page: OfficeGuide,
    path: "/resources/virtual-office-checklist",
    meta: office,
    title: "Plan a virtual office people will actually use.",
  },
  {
    Page: HandoverGuide,
    path: "/resources/team-handover-template",
    meta: handover,
    title: "Leave a handover the next person can use.",
  },
  {
    Page: AgentGuide,
    path: "/resources/ai-agent-task-brief",
    meta: agent,
    title: "Give an AI agent a clear task.",
  },
] as const;

const knownPaths = new Set<string>([...SITE_PATHS, ...RESOURCE_PATHS]);

describe("the additional resource library", () => {
  it.each(pages)(
    "renders the complete read-only $path with actual beta metadata",
    ({ Page, meta, title }) => {
      const doc = documentOf(renderToStaticMarkup(<Page />));
      expect(doc.querySelectorAll("main")).toHaveLength(1);
      expect(doc.querySelectorAll("main h1")).toHaveLength(1);
      expect(doc.querySelector("main h1")?.textContent).toBe(title);
      expect(meta.description).toBeTruthy();
      expect(meta.robots).toEqual({ index: false, follow: false });
      expect(doc.querySelectorAll("main form, main input, main button")).toHaveLength(0);
      expect(
        [...doc.querySelectorAll("main img")].every((image) => Boolean(image.getAttribute("alt")?.trim())),
      ).toBe(true);
      const links = [...doc.querySelectorAll("main a[href]")].map((link) => link.getAttribute("href"));
      expect(links.length).toBeGreaterThan(0);
      expect(links.every((href) => href !== null && knownPaths.has(href))).toBe(true);
    },
  );

  it("keeps the frozen nineteen pages separate and all four editorial paths unique", () => {
    expect(SITE_PATHS).toHaveLength(19);
    expect(RESOURCE_PATHS).toEqual(pages.map(({ path }) => path));
    expect(knownPaths.size).toBe(23);
    expect(new Set(pages.map(({ meta }) => meta.title)).size).toBe(4);
    expect(new Set(pages.map(({ meta }) => meta.description)).size).toBe(4);
  });

  it("makes the resource index and each real guide reachable from the site's Help navigation", () => {
    const footer = documentOf(renderToStaticMarkup(<Footer />));
    expect(footer.querySelectorAll('a[href="/resources"]')).toHaveLength(1);
    expect(footer.querySelector('a[href="/resources"]')?.textContent).toBe("Resources");
    expect(footer.querySelector('a[href="/help"]')?.textContent).toBe("Answers");
    const index = documentOf(renderToStaticMarkup(<ResourceIndex />));
    expect(index.querySelector('main a[href="/help"]')).not.toBeNull();
    for (const path of RESOURCE_PATHS.slice(1)) {
      expect(index.querySelectorAll(`main a[href="${path}"]`)).toHaveLength(1);
    }
    for (const { Page } of pages.slice(1)) {
      const article = documentOf(renderToStaticMarkup(<Page />));
      expect(article.querySelector('main nav[aria-label="Resources"] a[href="/resources"]')).not.toBeNull();
      expect(article.querySelector('main nav[aria-label="Read next"] a[href="/help"]')).not.toBeNull();
    }
  });
});

describe("original actionable content", () => {
  it("includes a complete planning checklist and a specific-link visitor boundary", () => {
    const doc = documentOf(renderToStaticMarkup(<OfficeGuide />));
    expect(doc.querySelectorAll("main table tbody tr")).toHaveLength(5);
    expect(doc.querySelector("main table")?.textContent).toContain(
      "Only the agreed meeting or explicitly shared item",
    );
    expect(doc.querySelector("main article")?.textContent).toContain(
      "Do not make a green dot a measure of productivity",
    );
  });

  it("contains the full eight-field handover template and a clearly fictional worked example", () => {
    const doc = documentOf(renderToStaticMarkup(<HandoverGuide />));
    expect([...doc.querySelectorAll("main dl")].map((list) => list.querySelectorAll("dt").length)).toEqual([
      8, 8,
    ]);
    expect(doc.querySelector("main")?.textContent).toContain("fictional design team");
    expect(doc.querySelector("main")?.textContent).toContain("not yet been verified with large text");
  });

  it("contains a full bounded AI brief and separate review before any real action", () => {
    const doc = documentOf(renderToStaticMarkup(<AgentGuide />));
    expect([...doc.querySelectorAll("main dl")].map((list) => list.querySelectorAll("dt").length)).toEqual([
      7, 7,
    ]);
    expect(doc.querySelector("main")?.textContent).toContain("Do not send emails or place an order.");
    expect(doc.querySelector("main")?.textContent).toContain(
      "report the missing information rather than invent a value",
    );
  });
});
