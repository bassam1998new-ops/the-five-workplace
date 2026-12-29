// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import WorkplaceHR, { metadata } from "../../../app/(site)/workplace-hr/page";
import Home, { metadata as homeMetadata } from "../../../app/(site)/page";
import Office from "../../../app/(site)/office/page";
import Security from "../../../app/(site)/security/page";
import Prices from "../../../app/(site)/prices/page";
import Compare from "../../../app/(site)/compare/page";
import Help from "../../../app/(site)/help/page";
import Work from "../../../app/(site)/work/page";
import { SuiteMenu } from "../../../components/site/header/MenuPanels";
import { SITE_PATHS } from "../../../components/site/product-pages/additional/site-routes";
import { RESOURCE_PATHS } from "../../../components/site/resources/content";
import { HELP_GUIDE_PATHS } from "../../../components/site/help/content";
import { SOLUTION_PATHS } from "../../../components/site/solutions/content";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
const doc = (markup: string): Document => new DOMParser().parseFromString(markup, "text/html");

describe("Workplace and HR marketing", () => {
  it("resolves social share images to the permanent Workplace hostname without changing the indexing policy", () => {
    for (const pageMetadata of [homeMetadata, metadata]) {
      expect(pageMetadata.metadataBase).toEqual(new URL("https://workplace.thefive.space"));
      expect(pageMetadata.openGraph).toMatchObject({
        images: [{ url: "/site/media/share.jpg", width: 1200, height: 630 }],
      });
      expect(pageMetadata.twitter).toMatchObject({ images: ["/site/media/share.jpg"] });
      expect(new URL("/site/media/share.jpg", pageMetadata.metadataBase ?? undefined).href).toBe(
        "https://workplace.thefive.space/site/media/share.jpg",
      );
      expect(pageMetadata.robots).toEqual({ index: false, follow: false });
    }
  });
  it("renders the dedicated value-led page with three real scenarios and existing approved images", () => {
    const result = doc(renderToStaticMarkup(<WorkplaceHR />));
    expect(result.querySelectorAll("main")).toHaveLength(1);
    expect(result.querySelectorAll("main h1")).toHaveLength(1);
    expect(result.querySelector("main h1")?.textContent).toBe("From the first day to the everyday.");
    expect(result.querySelectorAll("main .duo")).toHaveLength(3);
    expect(result.querySelectorAll("main img")).toHaveLength(4);
    const text = result.querySelector("main")?.textContent;
    expect(text).toContain("An HR record is not an invitation to the office.");
    expect(text).toContain("When your company chooses a connection between the products");
    expect(text).toContain("not their reason for leave");
    expect(text).toContain("Task time is not attendance.");
    expect(text).toContain("without HR permission");
    expect(text).toContain("not company membership or a new role");
    expect(text).not.toContain("beta preview");
    expect(result.querySelectorAll("main form, main input, main button")).toHaveLength(0);
    const hrefs = [...result.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(["https://thefive.space", "/teams", "/start"]);
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(
      new Set([...SITE_PATHS, ...RESOURCE_PATHS, ...HELP_GUIDE_PATHS, ...SOLUTION_PATHS, "/workplace-hr"])
        .size,
    ).toBe(30);
  });

  it("makes the page discoverable from Home, the Suite menu and Help without changing HR's real external destination", () => {
    const home = doc(renderToStaticMarkup(<Home />));
    const menu = doc(renderToStaticMarkup(<SuiteMenu id="suite" open onClose={vi.fn()} />));
    const help = doc(renderToStaticMarkup(<Help />));
    expect(home.querySelectorAll('main .isl a[href="/workplace-hr"]')).toHaveLength(1);
    expect(menu.querySelectorAll('a[href="/workplace-hr"]')).toHaveLength(1);
    expect(menu.querySelectorAll('a[href="https://thefive.space"]')).toHaveLength(1);
    expect(help.querySelectorAll('nav[aria-label="Help guides"] a[href="/workplace-hr"]')).toHaveLength(1);
    expect(home.querySelector("main .isl")?.textContent).toContain("separate permissions and company access");
    expect(menu.body.textContent).toContain("access stays separate");
  });
});

describe("launch-copy decision boundaries", () => {
  it("treats shared links as specific access, never company membership or a guest role", () => {
    const office = doc(renderToStaticMarkup(<Office />));
    const security = doc(renderToStaticMarkup(<Security />));
    const prices = doc(renderToStaticMarkup(<Prices />));
    const headings = [...security.querySelectorAll("main table thead th")].map((th) => th.textContent.trim());
    expect(headings).toEqual(["Action", "Owner", "Admin", "Team lead", "Member"]);
    expect(office.querySelector("main")?.textContent).toContain("explicitly shared item");
    expect(security.querySelector("main")?.textContent).toContain(
      "not a company invitation or a member role",
    );
    expect(prices.querySelector("main")?.textContent).toContain("not a member of the company");
    expect(security.querySelector("main")?.textContent).toContain(
      "without HR permission or a Workplace member seat",
    );
  });

  it("preserves company-private boundaries, human approval and exact financial display", () => {
    const home = doc(renderToStaticMarkup(<Home />));
    const work = doc(renderToStaticMarkup(<Work />));
    const security = doc(renderToStaticMarkup(<Security />));
    const compare = doc(renderToStaticMarkup(<Compare />));
    expect(home.querySelector("main")?.textContent).toContain("a person approves anything before it is sent");
    expect(work.querySelector("main")?.textContent).toContain("The owner sees all company projects.");
    expect(security.querySelector("main")?.textContent).toContain("excluding private messages");
    expect(security.querySelector("main")?.textContent).toContain(
      "Paying does not give access to employee or Workplace work records, or a member seat.",
    );
    expect(home.querySelector("main")?.textContent).toContain("The full core Workplace product");
    expect(compare.querySelector("main")?.textContent).toContain(
      "The full core Workplace product, calls up to 4 people",
    );
    expect(security.querySelector("main")?.textContent).toContain(
      "Companies can require a second sign-in step.",
    );
    expect(compare.querySelector("main")?.textContent).toContain("These examples are not supplier quotes.");
    expect(compare.querySelector('a[href="https://www.gather.town/pricing"]')).not.toBeNull();
    expect(compare.querySelector('a[href="https://www.sowork.com/pricing"]')).not.toBeNull();
    expect([...home.querySelectorAll(".plans .amt")].map((node) => node.textContent)).toEqual([
      "$0",
      "$179",
      "$599",
      "Let’s talk",
    ]);
  });
});
