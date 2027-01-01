import type { ReactElement } from "react";

const DOTS = {
  done: "w-2.25 bg-signal-on",
  now: "w-7.5 bg-head",
  next: "w-2.25 bg-surface3",
};

export type Step = keyof typeof DOTS;

/** How far the person is. Drawn only: the title of each step says it in words. */
export function StepDots({ steps }: { readonly steps: readonly Step[] }): ReactElement {
  return (
    <div aria-hidden="true" className="flex gap-1.5">
      {steps.map((step, place) => (
        <span key={place} className={`h-2.25 rounded-pill ${DOTS[step]}`} />
      ))}
    </div>
  );
}
