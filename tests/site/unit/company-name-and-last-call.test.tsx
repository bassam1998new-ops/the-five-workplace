// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { CompanyName } from "../../../components/site/company-name";
import { LastCall } from "../../../components/site/last-call";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

beforeEach(() => {
  window.sessionStorage.clear();
  push.mockClear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function typeName(value: string): HTMLInputElement {
  const input = screen.getByLabelText<HTMLInputElement>("Company name");
  fireEvent.change(input, { target: { value } });
  return input;
}

function submit(input: HTMLInputElement, saved: string): void {
  const form = input.closest("form");
  if (form === null) throw new Error("The company name field is outside its form.");
  fireEvent.submit(form);
  expect(window.sessionStorage.getItem("co")).toBe(saved);
  expect(push).toHaveBeenCalledWith("/start");
}

it("is the prototype's label, field and button", () => {
  render(<CompanyName />);

  const input = screen.getByLabelText("Company name");
  expect(input.getAttribute("name")).toBe("company");
  expect(input.getAttribute("placeholder")).toBe("Company name");
  expect(input.getAttribute("maxlength")).toBe("28");
  expect(input.getAttribute("autocomplete")).toBe("organization");
  expect(screen.getByRole("button", { name: "Open your office free" })).toBeTruthy();
});

it("reads the saved name and keeps what is typed for this tab", () => {
  window.sessionStorage.setItem("co", "Acme");
  render(<CompanyName />);

  const input = screen.getByLabelText<HTMLInputElement>("Company name");
  expect(input.value).toBe("Acme");

  typeName("  Acme Labs  ");
  expect(input.value).toBe("  Acme Labs  ");
  expect(window.sessionStorage.getItem("co")).toBe("Acme Labs");
});

it("saves the trimmed name and goes to /start", () => {
  render(<CompanyName />);

  const input = typeName("  Acme Labs  ");
  expect(input.value).toBe("  Acme Labs  ");
  submit(input, "Acme Labs");
});

it("still takes the name when the tab cannot store it", () => {
  vi.spyOn(window.sessionStorage, "getItem").mockImplementation(() => {
    throw new Error("Storage is blocked.");
  });
  vi.spyOn(window.sessionStorage, "setItem").mockImplementation(() => {
    throw new Error("Storage is blocked.");
  });

  render(<CompanyName />);
  const input = typeName("Acme");
  const form = input.closest("form");
  if (form === null) throw new Error("The company name field is outside its form.");
  fireEvent.submit(form);

  expect(push).toHaveBeenCalledWith("/start");
});

it("draws the last call's heading, form, sign and Dina", () => {
  render(<LastCall heading="Walk in with your team" />);

  expect(screen.getByRole("heading", { level: 2, name: "Walk in with your team" })).toBeTruthy();
  expect(screen.getByLabelText("Company name").id).toBe("co-end");
  expect(screen.getByText("Your company")).toBeTruthy();
  expect(screen.getByAltText("Dina waves from an open doorway")).toBeTruthy();
});

it("shows on the sign what is typed, while it is typed", () => {
  render(<LastCall heading="Open your office today" />);

  typeName("  Acme  ");
  expect(screen.getByText("Acme")).toBeTruthy();

  typeName("   ");
  expect(screen.getByText("Your company")).toBeTruthy();
});

it("shows the name saved earlier in this tab and carries it to /start", () => {
  window.sessionStorage.setItem("co", "Acme");
  render(<LastCall heading="Start free" />);

  const input = screen.getByLabelText<HTMLInputElement>("Company name");
  expect(input.value).toBe("Acme");
  expect(screen.getByText("Acme")).toBeTruthy();

  submit(typeName("  Acme Labs  "), "Acme Labs");
});

it("keeps both forms on a page in step and submits the name from the last call panel", () => {
  render(
    <>
      <CompanyName id="co-top" />
      <LastCall heading="Open your office today" />
    </>,
  );

  const top = screen.getByLabelText<HTMLInputElement>("Company name", { selector: "#co-top" });
  const bottom = screen.getByLabelText<HTMLInputElement>("Company name", { selector: "#co-end" });

  fireEvent.change(top, { target: { value: "  Acme Labs  " } });
  expect(bottom.value).toBe("  Acme Labs  ");
  expect(screen.getByText("Acme Labs")).toBeTruthy();

  const form = bottom.closest("form");
  if (form === null) throw new Error("The company name field is outside its form.");
  fireEvent.submit(form);

  expect(window.sessionStorage.getItem("co")).toBe("Acme Labs");
  expect(push).toHaveBeenCalledWith("/start");
});

it("shows what is typed in the last call form in the top form too", () => {
  render(
    <>
      <CompanyName id="co-top" />
      <LastCall heading="Open your office today" />
    </>,
  );

  const top = screen.getByLabelText<HTMLInputElement>("Company name", { selector: "#co-top" });
  const bottom = screen.getByLabelText<HTMLInputElement>("Company name", { selector: "#co-end" });

  fireEvent.change(bottom, { target: { value: "Acme Labs" } });
  expect(top.value).toBe("Acme Labs");
  expect(screen.getByText("Acme Labs")).toBeTruthy();
});
