"use client";

import { useCallback, useState, type HTMLAttributes, type ReactElement } from "react";
import styles from "./rise.module.css";

interface RiseProps extends HTMLAttributes<HTMLElement> {
  /** The element that rises, so a section or a list needs no extra box around it. */
  readonly as?: "div" | "section" | "ul";
}

/** Rises into place the first time any of it is on screen, and stays there. */
export function Rise({ as: Element = "div", className, ...rest }: RiseProps): ReactElement {
  const [risen, setRisen] = useState(false);
  const watch = useCallback((element: HTMLElement | null): (() => void) | undefined => {
    if (element === null) return undefined;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      setRisen(true);
      observer.disconnect();
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <Element
      {...rest}
      ref={watch}
      className={[styles["rise"], className].filter(Boolean).join(" ")}
      data-risen={risen}
    />
  );
}
