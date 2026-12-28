import type { ReactElement } from "react";

export const DRAWINGS_3 = {
  camera: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 7h12v10H3zM15 11l6-3v8l-6-3" />
    </svg>
  ),
  screenShare: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 5h18v11H3zM9 20h6M12 16v4" />
    </svg>
  ),
  person: (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="3.6" />
      <path d="M5.5 20c.4-3.6 3-5.4 6.5-5.4s6.1 1.8 6.5 5.4" />
    </svg>
  ),
} as const satisfies Readonly<Record<string, ReactElement>>;
