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
      expect(doc.querySelector("main header")?.textContent).toMatch(/fictional.*beta/u);
      expect(
        doc.querySelector('main > section[aria-label="A fictional working day"]')?.textContent,
      ).toContain("not a live workspace or customer story");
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

  it("describes the actual planned collaboration boundaries, rather than invented results", () => {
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

describe("the three owner-directed frozen copy corrections", () => {
  it("preserves all four existing team cards except the meeting boundary and exactly three story links", () => {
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
              text: "Clients can join a meeting by link, without joining the company. Hours go to the right project and on to the invoice.",
            };
          case "Product team":
            return { ...card, hrefs: ["/solutions/product-teams"] };
          case "Support team":
            return { ...card, hrefs: ["/solutions/support-teams"] };
          case "More than one city":
            return { ...card, hrefs: ["/solutions/distributed-teams"] };
          case undefined:
          default:
            return card;
        }
      }),
    );
  });

  it("changes the one automatic HR data claim, preserving all other Teams facts", () => {
    const frozen = documentOf(readFileSync("prototype/marketing/teams.html", "utf8"));
    const actual = documentOf(renderToStaticMarkup(<Teams />));
    const expected = facts(frozen);
    expect(expected).toHaveLength(3);
    expect(facts(actual)).toEqual(
      expected.map((fact) =>
        fact.title === "People come from HR"
          ? {
              title: "One account, separate products",
              text: "The Five account is planned to be shared, but Workplace membership is separate. People are not added automatically from HR.",
            }
          : fact,
      ),
    );
  });
});

describe("the three owner-directed frozen copy corrections: Help", () => {
  it("replaces the one old invitation answer in both visible FAQ and actual structured data", () => {
    const frozen = documentOf(readFileSync("prototype/marketing/help.html", "utf8"));
    const actual = documentOf(renderToStaticMarkup(<Help />));
    const expected = answers(frozen).map(({ question, answer }) => ({
      question,
      answer:
        question === "How do I invite people?"
          ? "In the planned Workplace setup, people with invite access invite colleagues through Teams. A meeting link is for a meeting, not company membership. People are not added automatically from The Five HR."
          : answer,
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
