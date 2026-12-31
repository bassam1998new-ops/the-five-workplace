import { useEffect, useRef, type RefObject } from "react";

/** Moves the keyboard to a new step: its first code box, or its title. The first step is left alone. */
export function useStepFocus<Box extends HTMLElement>(step: string): RefObject<Box | null> {
  const box = useRef<Box>(null);
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    box.current?.querySelector<HTMLElement>("#otp-1, h1[tabindex]")?.focus({ preventScroll: true });
  }, [step]);
  return box;
}
