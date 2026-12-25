import { useEffect, useId, useRef, type ReactElement } from "react";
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
  goBack,
}: Unsaved & {
  readonly onKeep: () => void;
  readonly onDiscard: () => void;
  /** Puts the focus back in the text once the question goes. Must stay the same function. */
  readonly goBack: () => void;
}): ReactElement {
  const id = useId();
  const keep = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    keep.current?.focus();
    return goBack;
  }, [goBack]);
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
