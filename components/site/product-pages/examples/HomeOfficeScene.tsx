"use client";

import { useLayoutEffect, type ReactElement, type ReactNode } from "react";
import { illustrationStyle } from "../style";
import { fitHomeBubble } from "./fit-home-bubble";
import { useCycle } from "./use-cycle";

const LINES = [
  { name: "Dina", x: 21.6, y: 48, words: "Good morning. You have two meetings today.", side: 0 },
  { name: "Omar", x: 52.4, y: 41.5, words: "Can we launch on Friday?", side: 1 },
  { name: "Claude", x: 35.1, y: 54, words: "The contract is read. Two things to fix.", side: 0 },
  { name: "Tarek", x: 80.5, y: 57, words: "Best of three?", side: 1 },
  { name: "ChatGPT", x: 30.8, y: 61.5, words: "Three headlines are ready for you.", side: 0 },
  { name: "Lina", x: 86.8, y: 47.5, words: "Good to see you, even from Dubai.", side: 1 },
  { name: "Gemini", x: 45, y: 58.5, words: "I checked all 12 files.", side: 0 },
  { name: "Maya", x: 71.5, y: 52.5, words: "Let’s take this one outside.", side: 1 },
] as const;

const DELAYS = LINES.map(() => 2600);

export function HomeOfficeScene({ children }: { readonly children: ReactNode }): ReactElement {
  const { ref, index, playing } = useCycle(DELAYS);
  const current = LINES[index] ?? LINES[0];
  const previous = LINES[(index + LINES.length - 1) % LINES.length] ?? LINES[0];

  useLayoutEffect(() => {
    const scene = ref.current;
    const home = scene?.closest<HTMLElement>("#home");
    if (!scene || !home) return;
    let active = true;

    const fit = (): void => {
      if (!active) return;
      for (const bubble of scene.querySelectorAll<HTMLElement>(".say2")) {
        fitHomeBubble(bubble, home, window.innerWidth);
      }
    };

    fit();
    window.addEventListener("resize", fit);
    if (typeof FontFaceSet !== "undefined") void document.fonts.ready.then(fit);
    return () => {
      active = false;
      window.removeEventListener("resize", fit);
    };
  }, [index, ref]);

  return (
    <div ref={ref} className="hq" id="big" data-playing={playing}>
      {children}
      {[previous, current].map((line, i) => (
        <div
          key={line.name}
          className={`say2${i === 0 ? " previous-bubble" : ""}`}
          data-s={line.side}
          style={illustrationStyle({
            left: `clamp(14%, ${String(line.x)}%, 86%)`,
            top: `${String(line.y)}%`,
          })}
        >
          <small>{line.name}</small>
          {line.words}
        </div>
      ))}
    </div>
  );
}
