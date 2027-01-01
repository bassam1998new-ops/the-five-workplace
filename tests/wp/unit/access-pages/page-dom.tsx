import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactElement } from "react";
import { afterEach, beforeEach, vi, type Mock } from "vitest";
import { Toasts } from "../../../../app/wp/Toasts";
import words from "../../../../lib/wp/shared/i18n/words/en.json";

type Answer = () => Response;

export const done: Answer = () => new Response(null, { status: 204 });
export const refused =
  (status: number, headers: Record<string, string> = {}): Answer =>
  () =>
    Response.json({ error: { code: "WP_X" } }, { status, headers });

interface Server {
  /** What the API answers, by method and path. A path without an answer has no connection. */
  answers: Record<string, Answer>;
  /** The bodies that were posted. */
  sent: unknown[];
  goTo: Mock<(address: string) => void>;
}

/** A browser around one page, talking to answers the test chooses. */
export function pageDom(): Server {
  const server: Server = { answers: {}, sent: [], goTo: vi.fn() };
  beforeEach(() => {
    Object.assign(server, { answers: {}, sent: [], goTo: vi.fn() });
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    const origin = "https://workplace.example.com";
    vi.stubGlobal("location", { origin, href: origin, assign: server.goTo });
    vi.stubGlobal("fetch", async (request: Request) => {
      if (request.method === "POST") server.sent.push(await request.json());
      const path = new URL(request.url).pathname.replace("/api/workplace/v1", "");
      const answer = server.answers[`${request.method} ${path}`];
      if (!answer) throw new TypeError("no connection");
      return answer();
    });
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockReturnValue();
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });
  return server;
}

export function show(page: ReactElement): void {
  render(
    <NextIntlClientProvider locale="en" messages={words} timeZone="UTC">
      {page}
      <Toasts />
    </NextIntlClientProvider>,
  );
}

export const press = async (name: RegExp): Promise<void> => {
  fireEvent.click(await screen.findByRole("button", { name }));
};
export const type = (label: string, value: string): void => {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
};
export const title = (name: string): Promise<HTMLElement> => screen.findByRole("heading", { level: 1, name });
