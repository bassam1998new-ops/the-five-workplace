"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

interface Playback {
  readonly ref: RefObject<HTMLDivElement | null>;
  readonly playing: boolean;
}

interface Cycle extends Playback {
  readonly index: number;
}

export function usePlayback(): Playback {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (element === null || typeof IntersectionObserver === "undefined") return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let seen = false;

    function update(): void {
      setPlaying(seen && !calm.matches && !document.hidden);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        seen = entries.some(({ isIntersecting }) => isIntersecting);
        update();
      },
      { threshold: 0.2 },
    );
    observer.observe(element);
    calm.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      calm.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return { ref, playing };
}

export function useCycle(delays: readonly number[]): Cycle {
  const { ref, playing } = usePlayback();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const delay = delays[index];
    if (!playing || delay === undefined) return;
    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % delays.length);
    }, delay);
    return () => {
      window.clearTimeout(timer);
    };
  }, [delays, index, playing]);

  return { ref, index, playing };
}
