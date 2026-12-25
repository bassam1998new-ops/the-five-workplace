import type { ReactElement } from "react";
import { Button } from "../Button";
import { EmptyState, type EmptyStateProps } from "../EmptyState";

export interface ErrorStateProps extends Omit<EmptyStateProps, "action"> {
  /** The button's words, "Try again" in English. */
  readonly retryLabel: string;
  readonly onRetry: () => void;
  readonly retrying?: boolean;
}

export function ErrorState({ retryLabel, onRetry, retrying, ...props }: ErrorStateProps): ReactElement {
  return (
    <EmptyState
      {...props}
      role="alert"
      action={
        <Button variant="main" loading={retrying} onClick={onRetry}>
          {retryLabel}
        </Button>
      }
    />
  );
}
