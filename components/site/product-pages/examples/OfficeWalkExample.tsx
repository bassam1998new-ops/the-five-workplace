"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { illustrationStyle } from "../style";
import { fitHomeBubble } from "./fit-home-bubble";
import { usePlayback } from "./use-cycle";

const STOPS = [
  {
    x: 790,
    y: 505,
    name: "Maya",
    bx: 752,
    by: 432,
    words: "Morning! Can you look at the homepage with me?",
    duration: 3400,
  },
  {
    x: 842,
    y: 500,
    name: "Meeting room",
    bx: 842,
    by: 458,
    words: "Omar and Lina are inside. You knock.",
    duration: 2600,
  },
  {
    x: 940,
    y: 480,
    name: "Lina",
    bx: 998,
    by: 402,
    words: "Come in! Dina is taking the notes.",
    duration: 3200,
  },
  {
    x: 1105,
    y: 590,
    name: "Atlas, your agent",
    bx: 1151,
    by: 543,
    words: "May I email the three suppliers for their prices?",
    duration: 3400,
  },
  {
    x: 965,
    y: 690,
    name: "Yousef",
    bx: 1017,
    by: 605,
    words: "Coffee? Tell me about the launch.",
    duration: 3200,
  },
  {
    x: 745,
    y: 420,
    name: "Dina",
    bx: 708,
    by: 368,
    words: "Your notes are ready. Three tasks for today.",
    duration: 3400,
  },
] as const;

const x = (value: number): number => (((value - 361) * 2) / 1980) * 100;
const y = (value: number): number => (((value - 72) * 2 - 150) / 1230) * 100;
const INITIAL_POSITION = { x: 770, y: 432 };
const stopAt = (index: number): (typeof STOPS)[number] => STOPS[index] ?? STOPS[0];

function travelDuration(index: number): number {
  const stop = stopAt(index);
  const previous = stopAt((index + STOPS.length - 1) % STOPS.length);
  return Math.max(0.6, Math.hypot(stop.x - previous.x, stop.y - previous.y) / 170) * 1000;
}

interface WalkFrame {
  readonly index: number;
  readonly phase: "initial" | "walking" | "arrived";
}

const INITIAL_WALK: WalkFrame = { index: 0, phase: "initial" };

function useWalk(playing: boolean): WalkFrame {
  const latest = useRef(INITIAL_WALK);
  const [frame, setFrame] = useState(INITIAL_WALK);

  useEffect(() => {
    if (!playing) return;
    let timer: number | undefined;
    let paint: number | undefined;
    const show = (next: WalkFrame): void => {
      latest.current = next;
      setFrame(next);
    };
    function arrive(index: number): void {
      show({ index, phase: "arrived" });
      timer = window.setTimeout(() => {
        walk((index + 1) % STOPS.length);
      }, stopAt(index).duration);
    }
    function walk(index: number): void {
      show({ index, phase: "walking" });
      timer = window.setTimeout(() => {
        arrive(index);
      }, travelDuration(index));
    }

    if (latest.current.phase === "initial") {
      // The initial location must paint before its first transition can begin.
      paint = window.requestAnimationFrame(() => {
        paint = window.requestAnimationFrame(() => {
          walk(0);
        });
      });
    } else {
      timer = window.setTimeout(() => {
        arrive(latest.current.index);
      }, 0);
    }

    return () => {
      window.clearTimeout(timer);
      if (paint !== undefined) window.cancelAnimationFrame(paint);
    };
  }, [playing]);

  return frame;
}

function Walker(): ReactElement {
  return (
    <svg viewBox="0 0 44 62" aria-hidden="true">
      <ellipse cx="22" cy="58" rx="19" ry="4" fill="#0002" />
      <path d="M13 44h7v14h-7zM24 44h7v14h-7z" fill="#2c3050" />
      <rect x="7" y="25" width="30" height="24" rx="7" fill="#F6C945" />
      <rect x="10" y="4" width="24" height="23" rx="9" fill="#F1C9A2" />
      <path d="M9 14C8 4 14 1 22 1s15 3 13 13c-3-5-7-6-13-6S12 10 9 14z" fill="#3a2a24" />
    </svg>
  );
}

function useBubbleFit(ref: RefObject<HTMLDivElement | null>, index: number, showBubble: boolean): void {
  useLayoutEffect(() => {
    const scene = ref.current;
    const map = scene?.querySelector<HTMLElement>(".map");
    const bubble = map?.querySelector<HTMLElement>(".tk2");
    if (!scene || !map || !bubble) return;
    let active = true;
    const fit = (): void => {
      if (active) fitHomeBubble(bubble, scene, window.innerWidth);
    };
    const afterPan = (event: TransitionEvent): void => {
      if (event.target === map) fit();
    };
    fit();
    window.addEventListener("resize", fit);
    map.addEventListener("transitionend", afterPan);
    if (typeof FontFaceSet !== "undefined") void document.fonts.ready.then(fit);
    return () => {
      active = false;
      window.removeEventListener("resize", fit);
      map.removeEventListener("transitionend", afterPan);
    };
  }, [index, ref, showBubble]);
}

export function OfficeWalkExample({ children }: { readonly children: ReactNode }): ReactElement {
  const { ref, playing } = usePlayback();
  const { index, phase } = useWalk(playing);
  const stop = stopAt(index);
  const initial = playing && phase === "initial";
  const moving = playing && phase === "walking";
  const showBubble = !playing || phase === "arrived";
  const position = initial ? INITIAL_POSITION : stop;
  const duration = initial ? 0 : travelDuration(index);

  useBubbleFit(ref, index, showBubble);

  return (
    <div
      ref={ref}
      className="wk"
      data-playing={playing}
      style={illustrationStyle({
        "--px": `-${String(Math.min(47.3, Math.max(0, x(position.x) - 26)))}%`,
        "--pd": `${String(Math.min(800, duration * 0.8))}ms`,
      })}
    >
      <div className="map">
        {children}
        <div
          className={moving ? "me go" : "me"}
          style={illustrationStyle({
            left: `${String(x(position.x))}%`,
            top: `${String(y(position.y))}%`,
            "--t": `${String(duration)}ms`,
          })}
        >
          <Walker />
          <span>You</span>
        </div>
        {showBubble && (
          <div
            className="tk2"
            key={stop.name}
            style={illustrationStyle({ left: `${String(x(stop.bx))}%`, top: `${String(y(stop.by))}%` })}
          >
            <b>{stop.name}</b>
            {stop.words}
          </div>
        )}
      </div>
    </div>
  );
}
