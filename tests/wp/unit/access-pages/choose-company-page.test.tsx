// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import { ChooseCompanyPage } from "../../../../app/wp/(auth)/choose-company/ChooseCompanyPage";
import words from "../../../../lib/wp/shared/i18n/words/en.json";
import { stubPopupLayout } from "../ui/popup-dom";

const company = (id: string, name: string, over: object = {}) => ({
  id,
  name,
  role: null,
  isOwner: false,
  ownerName: "Nadia",
  workplaceOn: true,
  otherProducts: [],
  ...over,
});
const ME = {
  name: "Daniel",
  email: "daniel@example.com",
  workspaces: [],
  companies: [
    company("blue", "Blue Harbor", { role: "admin" }),
    company("cedar", "Cedar Studio", { workplaceOn: false }),
    company("palm", "Palm Travel"),
    company("bakery", "Bakery", { isOwner: true, workplaceOn: false, otherProducts: ["The Five HR"] }),
  ],
};

stubPopupLayout();

type Answer = () => Response;
const done: Answer = () => new Response(null, { status: 204 });
const refused =
  (status: number): Answer =>
  () =>
    Response.json({ error: { code: "WP_X" } }, { status });

let answers: Record<string, Answer>;
let goTo: Mock<(address: string) => void>;
let sent: unknown[];

beforeEach(() => {
  answers = { "GET /me": () => Response.json(ME) };
  goTo = vi.fn();
  sent = [];
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal("location", { origin: "https://workplace.example.com", assign: goTo });
  vi.stubGlobal("fetch", async (request: Request) => {
    if (request.method === "POST") sent.push(await request.json());
    const answer =
      answers[`${request.method} ${new URL(request.url).pathname.replace("/api/workplace/v1", "")}`];
    if (!answer) throw new TypeError("no connection");
    return answer();
  });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockReturnValue();
  render(
    <NextIntlClientProvider locale="en" messages={words} timeZone="UTC">
      <ChooseCompanyPage />
    </NextIntlClientProvider>,
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const press = async (name: RegExp): Promise<void> => {
  fireEvent.click(await screen.findByRole("button", { name }));
};
const title = (name: string) => screen.findByRole("heading", { level: 1, name });

describe("choosing a company", () => {
  it("says what the person is in each one", async () => {
    await title("Choose company");
    for (const line of ["Daniel · daniel@example.com", "Admin · Workplace", "Owner · Uses The Five HR"])
      expect(await screen.findByText(line)).toBeTruthy();
    expect(screen.getAllByText("Member · No Workplace access")).toHaveLength(2);
  });

  it("opens the office of the pressed company", async () => {
    answers["PUT /me/workspace"] = done;
    await press(/Blue Harbor/u);
    await title("Opening Blue Harbor");
    await vi.waitFor(() => {
      expect(goTo).toHaveBeenCalledExactlyOnceWith("/wp");
    });
  });

  it.each([
    [/Cedar Studio/u, "Workplace is not on", "Ask Nadia to turn it on."],
    [/Palm Travel/u, "You don't have access to Palm Travel.", "Ask Nadia to give you Workplace."],
  ])("says who can help with %s, and goes back to the list", async (row, heading, line) => {
    await press(row);
    await title(heading);
    expect(screen.getByText(line)).toBeTruthy();
    await press(/Choose another company/u);
    await title("Choose company");
  });

  it("says so when access ended since the list was read", async () => {
    answers["PUT /me/workspace"] = refused(403);
    await press(/Blue Harbor/u);
    expect(await title("You no longer have access to Blue Harbor")).toBeTruthy();
  });
});

describe("turning on Workplace", () => {
  it("opens the office", async () => {
    answers["PUT /companies/bakery/workplace"] = done;
    await press(/Turn on Workplace/u);
    await vi.waitFor(() => {
      expect(goTo).toHaveBeenCalledExactlyOnceWith("/wp");
    });
  });

  it("keeps the list and says so when it failed", async () => {
    answers["PUT /companies/bakery/workplace"] = refused(500);
    await press(/Turn on Workplace/u);
    expect((await screen.findByRole("alert")).textContent).toBe("Couldn't turn it on. Try again.");
    await press(/Blue Harbor/u);
  });
});

describe("a problem with the account", () => {
  it("offers to try again when the list did not load", async () => {
    await title("Choose company");
    await press(/Cedar Studio/u);
    delete answers["GET /me"];
    await press(/Choose another company/u);
    await title("Couldn't load your companies");
    answers["GET /me"] = () => Response.json(ME);
    await press(/Try again/u);
    expect(await title("Choose company")).toBeTruthy();
  });

  it("goes to sign-in when the session ended", async () => {
    answers["PUT /me/workspace"] = refused(401);
    await press(/Blue Harbor/u);
    await vi.waitFor(() => {
      expect(goTo).toHaveBeenCalledExactlyOnceWith("/signin");
    });
  });

  it("sends a person without a company to open their first one", async () => {
    await title("Choose company");
    await press(/Cedar Studio/u);
    answers["GET /me"] = () => Response.json({ ...ME, companies: [] });
    await press(/Choose another company/u);
    await title("You are not in a company yet");
    await press(/Create a new company/u);
    expect(goTo).toHaveBeenCalledExactlyOnceWith("/start");
  });

  it("signs out", async () => {
    answers["DELETE /auth/session"] = done;
    await press(/Sign out/u);
    await vi.waitFor(() => {
      expect(goTo).toHaveBeenCalledExactlyOnceWith("/signin");
    });
  });
});

describe("creating a company", () => {
  const name = () => screen.findByRole("textbox", { name: "Company name" });
  const send = async (): Promise<void> => {
    const buttons = await screen.findAllByRole("button", { name: "Create a new company" });
    fireEvent.click(buttons.at(-1) ?? document.body);
  };

  beforeEach(async () => {
    await press(/Create a new company/u);
    await screen.findByText(/^You already belong to Blue Harbor and 3 more\./u);
  });

  it("sends the name and the kind, and opens the office", async () => {
    answers["POST /workspaces"] = () => Response.json({ id: "new" }, { status: 201 });
    fireEvent.change(await name(), { target: { value: "Karim Consulting" } });
    fireEvent.click(screen.getByRole("radio", { name: "A freelancer" }));
    await send();
    await vi.waitFor(() => {
      expect(goTo).toHaveBeenCalledExactlyOnceWith("/wp");
    });
    expect(sent).toEqual([{ name: "Karim Consulting", accountType: "freelancer" }]);
  });

  it("asks for a name first", async () => {
    await send();
    expect(await screen.findByText("Enter your company name.")).toBeTruthy();
    expect(sent).toEqual([]);
  });

  it("keeps what was typed when it did not work", async () => {
    fireEvent.change(await name(), { target: { value: "Karim Consulting" } });
    await send();
    expect(await screen.findByText("Couldn't create the company. Try again.")).toBeTruthy();
    expect((await name()).getAttribute("value")).toBe("Karim Consulting");
  });

  it("goes back to the list", async () => {
    await press(/^Choose company$/u);
    await vi.waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });
});
