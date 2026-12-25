import { useEffect, useId, useRef, useState, type ReactElement } from "react";
import { Button } from "../Button";

export interface Unsaved {
  readonly question: string;
  readonly keepLabel: string;
  readonly discardLabel: string;
}

/** Takes the place of the buttons, so the question is asked inside the popup and not over it. */
export function Ask({
  question,
  keepLabel,
  discardLabel,
  onKeep,
  onDiscard,
}: Unsaved & { readonly onKeep: () => void; readonly onDiscard: () => void }): ReactElement {
  const id = useId();
  const keep = useRef<HTMLButtonElement>(null);
  // Read while rendering: once the question is on the page the focus has already left the text.
  const [typing] = useState(() => document.activeElement);
  useEffect(() => {
    keep.current?.focus();
    return () => {
      if (typing instanceof HTMLElement) typing.focus();
    };
  }, [typing]);
  return (
    <div role="group" aria-labelledby={id} className="flex flex-wrap items-center justify-end gap-2">
      <p id={id} className="me-auto text-body">
        {question}
      </p>
      <Button ref={keep} variant="quiet" onClick={onKeep}>
        {keepLabel}
      </Button>
      <Button variant="danger" onClick={onDiscard}>
        {discardLabel}
      </Button>
    </div>
  );
}
