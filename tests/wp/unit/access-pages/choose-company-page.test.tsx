// @vitest-environment jsdom
import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ChooseCompanyPage } from "../../../../app/wp/(auth)/choose-company/ChooseCompanyPage";
import { stubPopupLayout } from "../ui/popup-dom";
import { done, pageDom, press, refused, show, title, type } from "./page-dom";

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

const server = pageDom();

beforeEach(() => {
  server.answers = { "GET /me": () => Response.json(ME) };
  show(<ChooseCompanyPage />);
});

describe("choosing a company", () => {
  it("says what the person is in each one", async () => {
    await title("Choose company");
    for (const line of ["Daniel · daniel@example.com", "Admin · Workplace", "Owner · Uses The Five HR"])
      expect(await screen.findByText(line)).toBeTruthy();
    expect(screen.getAllByText("Member · No Workplace access")).toHaveLength(2);
  });

  it("opens the office of the pressed company", async () => {
    server.answers["PUT /me/workspace"] = done;
    await press(/Blue Harbor/u);
    await title("Opening Blue Harbor");
    await vi.waitFor(() => {
      expect(server.goTo).toHaveBeenCalledExactlyOnceWith("/wp");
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
    server.answers["PUT /me/workspace"] = refused(403);
    await press(/Blue Harbor/u);
    expect(await title("You no longer have access to Blue Harbor")).toBeTruthy();
  });
});

describe("turning on Workplace", () => {
  it("opens the office", async () => {
    server.answers["PUT /companies/bakery/workplace"] = done;
    await press(/Turn on Workplace/u);
    await vi.waitFor(() => {
      expect(server.goTo).toHaveBeenCalledExactlyOnceWith("/wp");
    });
  });

  it("keeps the list and says so when it failed", async () => {
    server.answers["PUT /companies/bakery/workplace"] = refused(500);
    await press(/Turn on Workplace/u);
    expect((await screen.findByRole("alert")).textContent).toBe("Couldn't turn it on. Try again.");
    await press(/Blue Harbor/u);
  });
});

describe("a problem with the account", () => {
  it("offers to try again when the list did not load", async () => {
    await title("Choose company");
    await press(/Cedar Studio/u);
    delete server.answers["GET /me"];
    await press(/Choose another company/u);
    await title("Couldn't load your companies");
    server.answers["GET /me"] = () => Response.json(ME);
    await press(/Try again/u);
    expect(await title("Choose company")).toBeTruthy();
  });

  it("goes to sign-in when the session ended", async () => {
    server.answers["PUT /me/workspace"] = refused(401);
    await press(/Blue Harbor/u);
    await vi.waitFor(() => {
      expect(server.goTo).toHaveBeenCalledExactlyOnceWith("/wp/signin");
    });
  });

  it("sends a person without a company to open their first one", async () => {
    await title("Choose company");
    await press(/Cedar Studio/u);
    server.answers["GET /me"] = () => Response.json({ ...ME, companies: [] });
    await press(/Choose another company/u);
    await title("You are not in a company yet");
    await press(/Create a new company/u);
    expect(screen.queryByText(/You already belong/u)).toBeNull();
    type("Company name", "Harbor Studio");
    await press(/Create a new company/u);
    await screen.findByText("Couldn't create the company. Try again.");
    server.answers["POST /workspaces"] = done;
    await press(/Create a new company/u);
    await vi.waitFor(() => {
      expect(server.goTo).toHaveBeenCalledExactlyOnceWith("/wp");
    });
  });

  it("signs out", async () => {
    server.answers["DELETE /auth/session"] = done;
    await press(/Sign out/u);
    await vi.waitFor(() => {
      expect(server.goTo).toHaveBeenCalledExactlyOnceWith("/wp/signin");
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
    server.answers["POST /workspaces"] = () => Response.json({ id: "new" }, { status: 201 });
    fireEvent.change(await name(), { target: { value: "Karim Consulting" } });
    fireEvent.click(screen.getByRole("radio", { name: "A freelancer" }));
    await send();
    await vi.waitFor(() => {
      expect(server.goTo).toHaveBeenCalledExactlyOnceWith("/wp");
    });
    expect(server.sent).toEqual([{ name: "Karim Consulting", accountType: "freelancer" }]);
  });

  it("asks for a name first", async () => {
    await send();
    expect(await screen.findByText("Enter your company name.")).toBeTruthy();
    expect(server.sent).toEqual([]);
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
