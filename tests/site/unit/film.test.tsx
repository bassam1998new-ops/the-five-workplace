// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { existsSync, readFileSync, statSync } from "node:fs";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CardFilm, HeroFilm } from "../../../components/site/film";
import { stubObserver } from "./observer";

const play = vi.fn<() => Promise<void>>();
const pause = vi.fn<() => void>();
const load = vi.fn<() => void>();

function stubCalm(matches: boolean): { set: (next: boolean) => void } {
  const query = Object.assign(new EventTarget(), { matches });
  vi.stubGlobal("matchMedia", () => query);
  return {
    set: (next) => {
      query.matches = next;
      query.dispatchEvent(new Event("change"));
    },
  };
}

function hideTab(hidden: boolean): void {
  vi.spyOn(document, "hidden", "get").mockReturnValue(hidden);
  document.dispatchEvent(new Event("visibilitychange"));
}

beforeEach(() => {
  play.mockReset().mockResolvedValue();
  pause.mockReset();
  load.mockReset();
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(pause);
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(load);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("playing", () => {
  it("plays on screen and pauses off screen", () => {
    stubCalm(false);
    const { report } = stubObserver();
    render(<HeroFilm name="work" />);
    const video = screen.getByLabelText(/^Projects in use/u);
    expect(video.querySelectorAll("source[src]")).toHaveLength(0);
    expect(load).not.toHaveBeenCalled();
    expect(play).not.toHaveBeenCalled();

    report(true);
    expect([...video.querySelectorAll("source[src]")].map((source) => source.getAttribute("src"))).toEqual([
      "/site/media/r-work-phone.mp4",
      "/site/media/r-work.mp4",
    ]);
    expect(load).toHaveBeenCalledTimes(1);
    expect(play).toHaveBeenCalledTimes(1);

    report(false);
    expect(pause).toHaveBeenCalledTimes(1);
    expect(video.querySelectorAll("source[src]")).toHaveLength(2);
    report(true);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("pauses while the tab is hidden", () => {
    stubCalm(false);
    const { report } = stubObserver();
    render(<HeroFilm name="work" />);
    report(true);

    hideTab(true);
    expect(pause).toHaveBeenCalledTimes(1);

    hideTab(false);
    expect(play).toHaveBeenCalledTimes(2);
  });

  it("never starts for someone who asked for less motion", () => {
    stubCalm(true);
    const { report } = stubObserver();
    render(<HeroFilm name="work" />);
    report(true);

    expect(play).not.toHaveBeenCalled();
    expect(load).not.toHaveBeenCalled();
    expect(screen.getByLabelText(/^Projects in use/u).querySelectorAll("source[src]")).toHaveLength(0);
  });

  it("follows the motion setting, but does not start a film that is off screen", () => {
    const calm = stubCalm(false);
    const { report } = stubObserver();
    render(<HeroFilm name="work" />);
    report(true);

    const video = screen.getByLabelText(/^Projects in use/u);
    calm.set(true);
    expect(pause).toHaveBeenCalledTimes(1);
    expect(video.querySelectorAll("source[src]")).toHaveLength(0);

    report(false);
    calm.set(false);
    expect(play).toHaveBeenCalledTimes(1);
    expect(video.querySelectorAll("source[src]")).toHaveLength(0);
    report(true);
    expect(video.querySelectorAll("source[src]")).toHaveLength(2);
    expect(play).toHaveBeenCalledTimes(2);
  });
});

describe("data-saving and playback refusal", () => {
  it("keeps the poster when the data-saving media query is on", () => {
    const calm = Object.assign(new EventTarget(), { matches: false });
    const data = Object.assign(new EventTarget(), { matches: true });
    vi.stubGlobal("matchMedia", (query: string) => (query.includes("reduced-data") ? data : calm));
    const { report } = stubObserver();
    render(<HeroFilm name="work" />);
    report(true);
    const video = screen.getByLabelText(/^Projects in use/u);
    expect(play).not.toHaveBeenCalled();
    expect(video.querySelectorAll("source[src]")).toHaveLength(0);
    expect(load).not.toHaveBeenCalled();

    data.matches = false;
    data.dispatchEvent(new Event("change"));
    expect(play).toHaveBeenCalledTimes(1);
    expect(video.querySelectorAll("source[src]")).toHaveLength(2);

    data.matches = true;
    data.dispatchEvent(new Event("change"));
    expect(pause).toHaveBeenCalled();
    expect(video.querySelectorAll("source[src]")).toHaveLength(0);
  });

  it("does not start a film when the browser connection requests data saving", () => {
    stubCalm(false);
    const original = Object.getOwnPropertyDescriptor(navigator, "connection");
    const connection = Object.assign(new EventTarget(), { saveData: true });
    Object.defineProperty(navigator, "connection", { configurable: true, value: connection });
    try {
      const { report } = stubObserver();
      const view = render(<HeroFilm name="work" />);
      report(true);
      expect(play).not.toHaveBeenCalled();
      expect(screen.getByLabelText(/^Projects in use/u).querySelectorAll("source[src]")).toHaveLength(0);
      connection.saveData = false;
      connection.dispatchEvent(new Event("change"));
      expect(play).toHaveBeenCalledTimes(1);
      view.unmount();
      expect(pause).toHaveBeenCalled();
    } finally {
      if (original === undefined) Reflect.deleteProperty(navigator, "connection");
      else Object.defineProperty(navigator, "connection", original);
    }
  });

  it("keeps the still picture when the browser refuses to play", async () => {
    stubCalm(false);
    play.mockRejectedValue(new DOMException("low power", "NotAllowedError"));
    const { report } = stubObserver();
    render(<HeroFilm name="work" />);
    report(true);
    await act(async () => {
      await Promise.allSettled(play.mock.results.map(({ value }) => value as Promise<void>));
    });

    expect(screen.getByLabelText(/^Projects in use/u).getAttribute("poster")).toBe("/site/media/r-work.jpg");
  });
});

const PROTOTYPE = "prototype/marketing";

interface Drawn {
  readonly label: string | null;
  readonly poster: string | undefined;
  readonly size: readonly (string | null)[];
  readonly sources: readonly (readonly (string | null | undefined)[])[];
}

const fileOf = (address: string | null): string | undefined => address?.split("/").at(-1);

/** The prototype names a single film on the video itself, and its kind only by the file's ending. */
function describeFilm(video: HTMLVideoElement): Drawn {
  const sources = [...video.querySelectorAll("source")];
  const own = fileOf(video.getAttribute("src"));
  return {
    label: video.getAttribute("aria-label"),
    poster: fileOf(video.getAttribute("poster")),
    size: [video.getAttribute("width"), video.getAttribute("height")],
    sources: own
      ? [[own, "video/webm", null]]
      : sources.map((source) => [
          fileOf(source.getAttribute("src") ?? source.getAttribute("data-src")),
          source.getAttribute("type"),
          source.getAttribute("media"),
        ]),
  };
}

function prototypeFilms(page: string): Drawn[] {
  const html = readFileSync(`${PROTOTYPE}/${page}.html`, "utf8");
  const parsed = new DOMParser().parseFromString(html, "text/html");
  return [...parsed.querySelectorAll("video")].map(describeFilm);
}

function builtFilms(element: ReactElement): Drawn[] {
  stubCalm(true);
  stubObserver();
  return [...render(element).container.querySelectorAll("video")].map(describeFilm);
}

describe("the same films as the prototype", () => {
  it.each(["office", "chat", "work", "dina", "agents", "reports"] as const)("on the %s page", (name) => {
    expect(builtFilms(<HeroFilm name={name} />)).toEqual(prototypeFilms(name));
  });

  it("on Home", () => {
    const cards = (
      <>
        <CardFilm name="chat" />
        <CardFilm name="work" />
        <CardFilm name="reports" wide />
      </>
    );

    const original = prototypeFilms("index");
    const phoneFiles = ["v-chat-phone.webm", "v-work-phone.webm", "v-reports-phone.webm"];
    const expected = phoneFiles.map((file, index) => {
      const frozen = original[index];
      if (!frozen) throw new Error("A frozen Home film is missing");
      return { ...frozen, sources: [[file, "video/webm", "(max-width:600px)"], ...frozen.sources] };
    });
    expect(original).toHaveLength(phoneFiles.length);
    expect(builtFilms(cards)).toEqual(expected);
  });

  it("with every file in the public folder", () => {
    const pages = ["index", "office", "chat", "work", "dina", "agents", "reports"];
    const files = pages
      .flatMap(prototypeFilms)
      .flatMap(({ poster, sources }) => [poster, ...sources.map(([file]) => file)]);
    const missing = files.filter((file) => !existsSync(`public/site/media/${String(file)}`));

    expect(files.length).toBeGreaterThan(20);
    expect(missing).toEqual([]);
  });

  it.each(["chat", "work", "reports"])(
    "serves a smaller mobile encoding of the original Home %s film",
    (name) => {
      const original = statSync(`public/site/media/v-${name}.webm`);
      const mobile = statSync(`public/site/media/v-${name}-phone.webm`);
      expect(mobile.size).toBeGreaterThan(0);
      expect(mobile.size).toBeLessThan(original.size);
    },
  );
});
