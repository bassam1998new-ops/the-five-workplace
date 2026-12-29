// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { z } from "zod";
import { afterEach, expect, it, vi } from "vitest";
import Prices, { metadata as prices } from "../../../app/(site)/prices/page";
import Compare, { metadata as compare } from "../../../app/(site)/compare/page";
import Teams, { metadata as teams } from "../../../app/(site)/teams/page";
import Security, { metadata as security } from "../../../app/(site)/security/page";
import About, { metadata as about } from "../../../app/(site)/about/page";
import Help, { metadata as help } from "../../../app/(site)/help/page";
import Contact, { metadata as contact } from "../../../app/(site)/contact/page";
import Privacy, { metadata as privacy } from "../../../app/(site)/privacy/page";
import Terms, { metadata as terms } from "../../../app/(site)/terms/page";
import Start, { metadata as start } from "../../../app/(site)/start/page";
import SignIn, { metadata as signin } from "../../../app/(site)/signin/page";
import {
  VerificationScreen,
  InviteColleaguesScreen,
  WelcomeBackScreen,
  WelcomeOfficeScreen,
} from "../../../components/site/product-pages/additional/FlowScreens";
import { SuiteMenu } from "../../../components/site/header/MenuPanels";
import { SITE_PATHS } from "../../../components/site/product-pages/additional/site-routes";
import { contactTopic } from "../../../components/site/product-pages/additional/forms";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
afterEach(() => {
  cleanup();
  window.history.replaceState({}, "", "/");
  window.sessionStorage.clear();
  vi.restoreAllMocks();
});
const pages = [
  { name: "prices", Page: Prices, meta: prices },
  { name: "compare", Page: Compare, meta: compare },
  { name: "teams", Page: Teams, meta: teams },
  { name: "security", Page: Security, meta: security },
  { name: "about", Page: About, meta: about },
  { name: "help", Page: Help, meta: help },
  { name: "contact", Page: Contact, meta: contact },
  { name: "privacy", Page: Privacy, meta: privacy },
  { name: "terms", Page: Terms, meta: terms },
  { name: "start", Page: Start, meta: start },
  { name: "signin", Page: SignIn, meta: signin },
] as const;
const doc = (markup: string) => new DOMParser().parseFromString(markup, "text/html");
const headings = (document: Document) =>
  [...document.querySelectorAll("main h1,main h2,main h3")].map((item) => item.textContent.trim());
it.each(pages)("renders the exact $name title, description and frozen headings", ({ name, Page, meta }) => {
  const frozen = doc(readFileSync(`prototype/marketing/${name}.html`, "utf8"));
  const result = doc(renderToStaticMarkup(<Page />));
  expect(result.querySelectorAll("main")).toHaveLength(1);
  expect(result.querySelectorAll("main h1")).toHaveLength(1);
  expect(meta.title).toBe(frozen.title);
  const descriptions: Readonly<Record<string, string>> = {
    security:
      "Decide who comes in, what they see and what they can change. Company roles, shared links, agent limits, sign-in and data export.",
    start: "Set up your virtual office with a company name, a plan and the people you choose to invite.",
    signin: "Sign in to your office with your Five account and personal or work email.",
  };
  expect(meta.description).toBe(
    descriptions[name] ?? frozen.querySelector('meta[name="description"]')?.getAttribute("content"),
  );
  const original = headings(frozen).map((heading) =>
    name === "teams" && heading === "People come from HR"
      ? "One account, separate products"
      : name === "security" && heading === "Guests"
        ? "Shared links"
        : heading,
  );
  if (name === "help") {
    original.splice(
      original.length - 1,
      0,
      "Read the help guides",
      "Who can hear me in the office?",
      "A meeting link is not a company invitation",
      "What should I check before approving an agent's work?",
    );
  }
  expect(headings(result)).toEqual(
    name === "start" ? ["Put your name above the door"] : name === "signin" ? ["Good to see you"] : original,
  );
});
it("preserves frozen pricing and comparison cells except the approved product and role corrections", () => {
  for (const { name, Page } of pages.filter((page) =>
    ["prices", "compare", "security"].includes(page.name),
  )) {
    const frozen = doc(readFileSync(`prototype/marketing/${name}.html`, "utf8"));
    const result = doc(renderToStaticMarkup(<Page />));
    const cells = (document: Document) =>
      [...document.querySelectorAll("main table tr")].map((row) =>
        [...row.querySelectorAll("td,th")].map((cell) => cell.textContent.trim()),
      );
    let expected = cells(frozen);
    if (name === "compare") {
      expected = expected.map((row) =>
        row.map((cell) =>
          cell === "Works with The Five HR and The Five Finance"
            ? "Separate products, one Five account"
            : cell === "The full product, calls up to 4 people"
              ? "The full core Workplace product, calls up to 4 people"
              : cell,
        ),
      );
    }
    if (name === "security") {
      expected = expected
        .filter((row) => row[0] !== "Invite guests" && row[0] !== "Turn apps on or off")
        .map((row) =>
          row
            .slice(0, -1)
            .map((cell) => (cell === "Pay and change the plan" ? "Change or cancel a plan" : cell)),
        );
    }
    expect(cells(result)).toEqual(expected);
  }
  expect(renderToStaticMarkup(<Compare />)).toContain("They may have changed since.");
});
it("keeps legal drafts out of force and exposes the approved content", () => {
  for (const Page of [Privacy, Terms])
    expect(renderToStaticMarkup(<Page />)).toContain(
      "Draft of 25 December 2026. Not in force until it is approved.",
    );
});
it("searches exact FAQ copy and restores all answers when cleared", () => {
  render(<Help />);
  const input = screen.getByRole("searchbox", { name: "Search the answers" });
  fireEvent.change(input, { target: { value: "call Free" } });
  expect(screen.getByText("How many people fit in a call?")).toBeTruthy();
  expect(screen.queryByText("How do I leave?")).toBeNull();
  fireEvent.change(input, { target: { value: "zzzzzzz" } });
  expect(screen.getByText(/No answer with those words/)).toBeTruthy();
  fireEvent.change(input, { target: { value: "" } });
  expect(screen.getByText("How do I leave?")).toBeTruthy();
});
it("preserves Finance and Sales contact links and validates without sending", () => {
  expect(contactTopic("#finance")).toBe("Tell me when The Five Finance is ready.");
  expect(contactTopic("#sales")).toBe("Tell me when The Five Sales is ready.");
  render(<Contact />);
  fireEvent.click(screen.getByRole("button", { name: "Send message" }));
  expect(screen.getByRole("alert").textContent).toContain("Tell us your name.");
  fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Sample visitor" } });
  fireEvent.change(screen.getByLabelText("Email address (personal or work)"), {
    target: { value: "sample@example.test" },
  });
  fireEvent.change(screen.getByLabelText("Message"), { target: { value: "A question" } });
  fireEvent.click(screen.getByRole("button", { name: "Send message" }));
  expect(screen.getByRole("alert").textContent).toContain("Your message was not sent.");
  expect(screen.queryByText("We have your message")).toBeNull();
});
it("switches actual Finance and Sales topic anchors on the mounted Contact page", async () => {
  window.history.replaceState({}, "", "/contact#finance");
  const close = vi.fn();
  render(
    <>
      <SuiteMenu id="suite" open onClose={close} />
      <Contact />
    </>,
  );
  const message = screen.getByLabelText<HTMLTextAreaElement>("Message");
  expect(message.value).toBe("Tell me when The Five Finance is ready.");
  fireEvent.click(screen.getByRole("link", { name: /The Five Sales Soon/ }));
  await waitFor(() => {
    expect(message.value).toBe("Tell me when The Five Sales is ready.");
  });
  expect(window.location.hash).toBe("#sales");
  expect(close).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole("link", { name: /The Five Finance Soon/ }));
  await waitFor(() => {
    expect(message.value).toBe("Tell me when The Five Finance is ready.");
  });
  expect(window.location.hash).toBe("#finance");
  expect(close).toHaveBeenCalledTimes(2);
});
it("prefills company name, validates and never advances without a verified code send", () => {
  window.sessionStorage.setItem("co", "Sample Co");
  render(<Start />);
  expect(screen.getByLabelText<HTMLInputElement>("Company name").value).toBe("Sample Co");
  fireEvent.change(screen.getByLabelText("Email address (personal or work)"), {
    target: { value: "sample@example.test" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Continue" }));
  expect(screen.getByRole("alert").textContent).toContain("No code was sent.");
  expect(screen.queryByText("Check your email")).toBeNull();
});
it("sign-in displays the actual unavailable response rather than a fake authentication step", () => {
  render(<SignIn />);
  fireEvent.change(screen.getByLabelText("Email address (personal or work)"), {
    target: { value: "sample@example.test" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Send the code" }));
  expect(screen.getByRole("alert").textContent).toContain("No code was sent.");
  expect(screen.queryByText("Welcome back")).toBeNull();
});
it("the code and invitation designs emit input only to their supplied verified-flow handlers", () => {
  const verify = vi.fn();
  const change = vi.fn();
  render(
    <VerificationScreen
      email="sample@example.test"
      signup
      status=""
      onVerify={verify}
      onChangeEmail={change}
    />,
  );
  fireEvent.paste(screen.getByLabelText("Digit 1"), { clipboardData: { getData: () => "123456" } });
  expect(verify).toHaveBeenCalledExactlyOnceWith("123456");
  cleanup();
  const submit = vi.fn();
  const later = vi.fn();
  render(<InviteColleaguesScreen error="" onInvites={submit} onLater={later} />);
  fireEvent.change(screen.getByLabelText("Colleague 1"), { target: { value: "not-email" } });
  fireEvent.click(screen.getByRole("button", { name: "Invite and continue" }));
  expect(submit).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText("Colleague 1"), { target: { value: "guest@example.test" } });
  fireEvent.click(screen.getByRole("button", { name: "Invite and continue" }));
  expect(submit).toHaveBeenCalledWith(["guest@example.test"]);
  fireEvent.click(screen.getByRole("button", { name: "Do this later" }));
  expect(later).toHaveBeenCalledOnce();
});
it("renders welcome designs only from supplied confirmed context and actual desk link", () => {
  const back = doc(renderToStaticMarkup(<WelcomeBackScreen deskHref="/app/desk" />));
  expect(back.querySelector("a")?.getAttribute("href")).toBe("/app/desk");
  const arrival = doc(
    renderToStaticMarkup(<WelcomeOfficeScreen company="Sample Co" inviteCount={2} deskHref="/app/desk" />),
  );
  expect(arrival.body.textContent).toContain("Welcome to Sample Co");
  expect(arrival.body.textContent).toContain("Two invites are on the way.");
  expect(arrival.querySelector("a")?.getAttribute("href")).toBe("/app/desk");
});

it("includes nineteen real page routes and reserves the twentieth board for 404", () => {
  expect(SITE_PATHS).toHaveLength(19);
  for (const path of SITE_PATHS) {
    const route = path === "/" ? "app/(site)/page.tsx" : `app/(site)${path}/page.tsx`;
    expect(readFileSync(route, "utf8")).toContain("export default function Page");
  }
  expect(readFileSync("app/(site)/not-found.tsx", "utf8")).toContain("NotFound");
});
it("publishes only the approved structured FAQ words in the source preview", () => {
  const result = doc(renderToStaticMarkup(<Help />));
  const raw: unknown = JSON.parse(
    result.querySelector('script[type="application/ld+json"]')?.textContent ?? "null",
  );
  const data = z
    .object({ "@type": z.string(), mainEntity: z.array(z.object({ name: z.string() })) })
    .parse(raw);
  expect(data["@type"]).toBe("FAQPage");
  expect(data.mainEntity).toHaveLength(13);
  expect(data.mainEntity[0]?.name).toBe("How do I open an office?");
});
