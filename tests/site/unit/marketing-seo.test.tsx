// @vitest-environment jsdom
import { readdirSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import Home, { metadata as homeMetadata } from "../../../app/(site)/page";
import { metadata as hrMetadata } from "../../../app/(site)/workplace-hr/page";
import { metadata as signinMetadata } from "../../../app/(site)/signin/page";
import sitemap from "../../../app/sitemap";
import robots from "../../../app/robots";
import { GET as llms } from "../../../app/llms.txt/route";
import nextConfig from "../../../next.config";
import {
  allMarketingRoutes,
  indexableMarketingUrls,
  isPublicMarketingPath,
  MARKETING_PATHS,
  PUBLIC_MARKETING_PATHS,
  SITE_PATHS,
  marketingRoute,
} from "../../../lib/wp/shared/site-routes";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const origin = "https://workplace.thefive.space";
const documentOf = (markup: string): Document => new DOMParser().parseFromString(markup, "text/html");

describe("the canonical marketing catalogue", () => {
  it("covers all and only the thirty actual pages, each using its own canonical path", () => {
    const pages = readdirSync("app/(site)", { recursive: true, encoding: "utf8" })
      .filter((name) => name.endsWith("page.tsx"))
      .map((file) => ({ file, path: `/${file.replace(/page\.tsx$/u, "").replace(/\/$/u, "")}` }));
    const paths = pages.map(({ path }) => path);
    expect(new Set(paths)).toEqual(new Set(MARKETING_PATHS));
    expect(paths).toHaveLength(30);
    expect(SITE_PATHS).toHaveLength(19);
    expect(PUBLIC_MARKETING_PATHS).toHaveLength(28);
    for (const { file, path } of pages) {
      expect(readFileSync(`app/(site)/${file}`, "utf8")).toContain(`marketingMetadata("${path}")`);
    }
    const entries = allMarketingRoutes();
    expect(new Set(entries.map(({ canonical }) => canonical)).size).toBe(30);
    expect(new Set(entries.map(({ title }) => title)).size).toBe(30);
    expect(new Set(entries.map(({ description }) => description)).size).toBe(30);
    for (const entry of entries) {
      expect(entry.canonical).toBe(new URL(entry.path, origin).href);
      expect(entry.robots).toEqual({ index: false, follow: false });
    }
  });

  it("emits route-specific canonical and social URLs while keeping existing noindex and share image", () => {
    for (const [path, meta] of [
      ["/", homeMetadata],
      ["/workplace-hr", hrMetadata],
      ["/signin", signinMetadata],
    ] as const) {
      const canonical = new URL(path, origin).href;
      expect(meta.alternates).toEqual({ canonical });
      expect(meta.openGraph).toMatchObject({
        url: canonical,
        images: [{ url: "/site/media/share.jpg", width: 1200, height: 630 }],
      });
      expect(meta.robots).toEqual({ index: false, follow: false });
    }
  });
});

describe("discovery respects the existing release boundary", () => {
  it("publishes no noindexed URLs in the sitemap, and never signs people in via discovery", () => {
    expect(sitemap()).toEqual([]);
    const publicPage = marketingRoute("/office");
    const signin = marketingRoute("/signin");
    expect(
      indexableMarketingUrls([
        { ...publicPage, robots: { index: true, follow: true } },
        { ...signin, robots: { index: true, follow: true } },
      ]),
    ).toEqual([`${origin}/office`]);
    expect(isPublicMarketingPath("/workplace-hr")).toBe(true);
    for (const path of [
      "/wp",
      "/api/workplace/v1/health",
      "/signin",
      "/start",
      "/office?private",
      "/unknown",
      "https://workplace.thefive.space/office",
    ]) {
      expect(isPublicMarketingPath(path)).toBe(false);
    }
  });

  it("lets public crawlers observe noindex, disallows private paths and supplies no sitemap advertisement", async () => {
    expect(robots()).toEqual({
      rules: {
        userAgent: "*",
        allow: "/",
        disallow: ["/api$", "/api/", "/wp$", "/wp/", "/signin$", "/signin/", "/start$", "/start/"],
      },
    });
    const headers = await nextConfig.headers?.();
    expect(headers).toEqual(
      ["/api", "/wp", "/signin", "/start"].map((path) => ({
        source: `${path}/:path*`,
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      })),
    );
  });
});

describe("AI-readable public metadata", () => {
  it("exposes truthful public links to assistants without authentication URLs or copied prices", async () => {
    const response = llms();
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    const text = await response.text();
    const links = [...text.matchAll(/\]\((https:\/\/[^)]+)\)/gu)].map((match) => match[1]);
    expect(new Set(links)).toEqual(new Set(PUBLIC_MARKETING_PATHS.map((path) => new URL(path, origin).href)));
    expect(text).not.toMatch(/\$(?:179|599)|automatic HR access/iu);
  });

  it("describes only the visible product and publisher in structured data, without fabricated offer or review data", () => {
    const page = documentOf(renderToStaticMarkup(<Home />));
    const structured: unknown[] = [...page.querySelectorAll('script[type="application/ld+json"]')].map(
      (script): unknown => JSON.parse(script.textContent),
    );
    expect(structured).toContainEqual({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          "@id": `${origin}/#organization`,
          name: "The Five",
          url: "https://thefive.space",
        },
        {
          "@type": "SoftwareApplication",
          "@id": `${origin}/#workplace`,
          name: "The Five Workplace",
          url: `${origin}/`,
          description: homeMetadata.description,
          applicationCategory: "BusinessApplication",
          publisher: { "@id": `${origin}/#organization` },
        },
      ],
    });
    expect(page.querySelector('script[type="application/ld+json"]')?.textContent).not.toMatch(
      /"offers"|"aggregateRating"|"review"/u,
    );
  });
});
