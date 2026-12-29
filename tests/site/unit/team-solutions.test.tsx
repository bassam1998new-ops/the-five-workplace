// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import Distributed, { metadata as distributed } from "../../../app/(site)/solutions/distributed-teams/page";
import Product, { metadata as product } from "../../../app/(site)/solutions/product-teams/page";
import Support, { metadata as support } from "../../../app/(site)/solutions/support-teams/page";
import Teams from "../../../app/(site)/teams/page";
import Help from "../../../app/(site)/help/page";
import { HELP_GUIDE_PATHS } from "../../../components/site/help/content";
import { RESOURCE_PATHS } from "../../../components/site/resources/content";
import { SOLUTION_PATHS } from "../../../components/site/solutions/content";
import { SITE_PATHS } from "../../../components/site/product-pages/additional/site-routes";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const documentOf = (markup: string): Document => new DOMParser().parseFromString(markup, "text/html");

const pages = [
  {
    Page: Distributed,
    path: "/solutions/distributed-teams",
    title: "Three places. One working day.",
    meta: distributed,
  },
  {
    Page: Product,
    path: "/solutions/product-teams",
    title: "From a question to a finished task.",
    meta: product,
  },
  {
    Page: Support,
    path: "/solutions/support-teams",
    title: "Leave fewer questions waiting.",
    meta: support,
  },
] as const;

const knownPaths = new Set<string>([
  ...SITE_PATHS,
  ...RESOURCE_PATHS,
  ...HELP_GUIDE_PATHS,
  ...SOLUTION_PATHS,
]);

describe("the additional team solutions", () => {
  it.each(pages)(
    "renders a full fictional $path with local concept and Teams links",
    ({ Page, title, meta }) => {
      const doc = documentOf(renderToStaticMarkup(<Page />));
      expect(doc.querySelectorAll("main")).toHaveLength(1);
      expect(doc.querySelectorAll("main h1")).toHaveLength(1);
      expect(doc.querySelector("main h1")?.textContent).toBe(title);
      expect(doc.querySelector("main header")?.textContent).toContain("fictional");
      expect(
        doc.querySelector('main > section[aria-label="A fictional working day"]')?.textContent,
      ).toContain("they are not customer stories");
      expect(doc.querySelectorAll('main > section[aria-label="A fictional working day"] .duo')).toHaveLength(
        3,
      );
      expect(doc.querySelectorAll("main .fa > div")).toHaveLength(3);
      expect(doc.querySelectorAll("main form, main input, main button")).toHaveLength(0);
      expect(doc.querySelectorAll("main img")).toHaveLength(4);
      expect([...doc.querySelectorAll("main img")].every((img) => Boolean(img.getAttribute("alt")))).toBe(
        true,
      );
      expect(meta.robots).toEqual({ index: false, follow: false });
      expect(meta.description).toBeTruthy();
      expect(doc.querySelectorAll('main a[href="/teams"]')).toHaveLength(2);
      const links = [...doc.querySelectorAll("main a[href]")].map((link) => link.getAttribute("href") ?? "");
      expect(links.every((href) => knownPaths.has(href))).toBe(true);
    },
  );

  it("keeps the new paths distinct from the frozen board, resources and Help", () => {
    expect(SITE_PATHS).toHaveLength(19);
    expect(RESOURCE_PATHS).toHaveLength(4);
    expect(HELP_GUIDE_PATHS).toHaveLength(3);
    expect(SOLUTION_PATHS).toEqual(pages.map(({ path }) => path));
    expect(knownPaths.size).toBe(29);
    expect(new Set(pages.map(({ meta }) => meta.title)).size).toBe(3);
    expect(new Set(pages.map(({ meta }) => meta.description)).size).toBe(3);
  });

  it("describes the actual collaboration boundaries, rather than invented results", () => {
    const remote = documentOf(renderToStaticMarkup(<Distributed />));
    expect(remote.querySelector("main")?.textContent).toContain("Focus is a person's own signal");
    expect(remote.querySelector("main")?.textContent).toContain("each person's local time");
    const delivery = documentOf(renderToStaticMarkup(<Product />));
    expect(delivery.querySelector("main")?.textContent).toContain("marked as blocked rather than finished");
    expect(delivery.querySelector("main")?.textContent).toContain("the reviewer makes that decision");
    const service = documentOf(renderToStaticMarkup(<Support />));
    expect(service.querySelector("main")?.textContent).toContain(
      "without making the visitor a company member",
    );
    expect(service.querySelector("main")?.textContent).toContain("reads only what Leila may read");
    expect(service.querySelector("main")?.textContent).toContain("A ready draft is not a sent reply.");
  });
});

function teamCards(doc: Document) {
  return [...doc.querySelectorAll("main .tm4 > *")].map((card) => ({
    kind: card.querySelector("small")?.textContent,
    heading: card.querySelector("h3")?.textContent,
    text: card.querySelector("p")?.textContent,
    hrefs: [...card.querySelectorAll("a")].map((link) => link.getAttribute("href")),
  }));
}

function facts(doc: Document) {
  return [...doc.querySelectorAll("main .fa > *")].map((fact) => ({
    title: fact.querySelector("h3")?.textContent,
    text: fact.querySelector("p")?.textContent,
  }));
}

function answers(doc: Document) {
  return [...doc.querySelectorAll("main .kinds details")].map((detail) => ({
    question: detail.querySelector("summary")?.textContent,
    answer: detail.querySelector("p")?.textContent,
  }));
}

describe("the owner-directed frozen Teams copy corrections", () => {
  it("preserves all four existing team cards with the exact approved launch copy and three story links", () => {
    const frozen = documentOf(readFileSync("prototype/marketing/teams.html", "utf8"));
    const actual = documentOf(renderToStaticMarkup(<Teams />));
    const expected = teamCards(frozen);
    expect(expected).toHaveLength(4);
    expect(teamCards(actual)).toEqual(
      expected.map((card) => {
        switch (card.kind) {
          case "Agency":
            return {
              ...card,
              text: "Share a meeting or a specific item with a client by link, without adding a company member. Keep project hours with the right project.",
            };
          case "Product team":
            return {
              ...card,
              text: "A review room and one board from idea to done. Give Forge a small fix to prepare, then review the result.",
              hrefs: ["/solutions/product-teams"],
            };
          case "Support team":
            return {
              ...card,
              text: "Ask Dina to watch the channel for urgent messages. Sage drafts the replies and a person approves what is sent.",
              hrefs: ["/solutions/support-teams"],
            };
          case "More than one city":
            return {
              ...card,
              text: "Local time is on the calendar. Leave decisions and next steps for colleagues working in other time zones.",
              hrefs: ["/solutions/distributed-teams"],
            };
          case undefined:
          default:
            return card;
        }
      }),
    );
  });

  it("changes the automatic HR and leave claim, preserving all other Teams facts", () => {
    const frozen = documentOf(readFileSync("prototype/marketing/teams.html", "utf8"));
    const actual = documentOf(renderToStaticMarkup(<Teams />));
    const expected = facts(frozen);
    expect(expected).toHaveLength(3);
    expect(facts(actual)).toEqual(
      expected.map((fact) =>
        fact.title === "People come from HR"
          ? {
              title: "One account, separate products",
              text: "One Five account, separate products and company access. People are not added automatically from HR.",
            }
          : fact.title === "Leave is on the map"
            ? { ...fact, text: "Know when teammates are away and when they are back." }
            : fact,
      ),
    );
  });
});

describe("the owner-directed frozen Help copy corrections", () => {
  it("replaces only the approved FAQ answers in both visible copy and actual structured data", () => {
    const frozen = documentOf(readFileSync("prototype/marketing/help.html", "utf8"));
    const actual = documentOf(renderToStaticMarkup(<Help />));
    const corrections: Readonly<Record<string, string>> = {
      "How do I open an office?":
        "Choose Start free, name your company and confirm your email. Set up the office and choose who gets access.",
      "How do I invite people?":
        "If you have permission to invite people, invite colleagues through Teams. Sharing a link to a meeting or an explicitly shared item is not a company invitation. People are not added automatically from The Five HR.",
      "Can I try it alone first?":
        "Yes. Start with your office and choose agents and teammates when you are ready.",
      "Who can hear me?":
        "When your microphone is on, people nearby or in the same room may hear you. Check the Nearby panel and microphone indicator.",
      "How do I change the plan?":
        "The owner reviews and confirms plan changes. Upgrades take effect after payment; downgrades and cancellations take effect at the next bill. Authorised billing people can pay.",
      "How do I leave?":
        "Company owners manage office closure and can export company data, excluding private messages. Each person can export their own data.",
    };
    const expected = answers(frozen).map(({ question, answer }) => ({
      question,
      answer: corrections[question ?? ""] ?? answer,
    }));
    expect(expected).toHaveLength(13);
    expect(answers(actual)).toEqual(expected);
    const raw: unknown = JSON.parse(
      actual.querySelector('script[type="application/ld+json"]')?.textContent ?? "null",
    );
    const faq = z
      .object({
        mainEntity: z.array(z.object({ name: z.string(), acceptedAnswer: z.object({ text: z.string() }) })),
      })
      .parse(raw);
    expect(
      faq.mainEntity.map(({ name, acceptedAnswer }) => ({ question: name, answer: acceptedAnswer.text })),
    ).toEqual(expected);
  });
});
