"use client";

import type { ReactElement, ReactNode } from "react";
import { illustrationStyle } from "../style";
import { useCycle } from "./use-cycle";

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
const DELAYS = STOPS.map(({ duration }) => duration + 800);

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

export function OfficeWalkExample({ children }: { readonly children: ReactNode }): ReactElement {
  const { ref, index, playing } = useCycle(DELAYS);
  const stop = STOPS[index] ?? STOPS[0];
  return (
    <div
      ref={ref}
      className="wk"
      data-playing={playing}
      style={illustrationStyle({
        "--px": `-${Math.min(47.3, Math.max(0, x(stop.x) - 26))}%`,
        "--pd": "800ms",
      })}
    >
      <div className="map">
        {children}
        <div
          className="me"
          style={illustrationStyle({ left: `${x(stop.x)}%`, top: `${y(stop.y)}%`, "--t": "800ms" })}
        >
          <Walker />
          <span>You</span>
        </div>
        <div
          className="tk2"
          key={stop.name}
          style={illustrationStyle({ left: `clamp(12%, ${x(stop.bx)}%, 88%)`, top: `${y(stop.by)}%` })}
        >
          <b>{stop.name}</b>
          {stop.words}
        </div>
      </div>
    </div>
  );
}
