import { useCallback, useEffect, useState } from "react";

/** Counts seconds down to 0. Reads the clock, so a sleeping tab is right when it wakes. */
export function useWait(first = 0): readonly [seconds: number, wait: (seconds: number) => void] {
  const [left, setLeft] = useState(first);
  const [until, setUntil] = useState(() => Date.now() + first * 1000);
  const isWaiting = left > 0;

  useEffect(() => {
    if (!isWaiting) return undefined;
    const timer = setInterval(() => {
      setLeft(Math.max(0, Math.ceil((until - Date.now()) / 1000)));
    }, 1000);
    return () => {
      clearInterval(timer);
    };
  }, [isWaiting, until]);

  const wait = useCallback((seconds: number): void => {
    setUntil(Date.now() + seconds * 1000);
    setLeft(seconds);
  }, []);
  return [left, wait];
}
