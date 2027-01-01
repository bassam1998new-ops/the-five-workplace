import { TriangleAlert } from "lucide-react";
import { useId, type ReactElement, type ReactNode } from "react";
import { cx } from "../cx";
import { labelIdFor } from "../field";

/** What the field's control has to carry, so the label and the error belong to it. */
interface FieldControl {
  readonly id: string;
  readonly "aria-invalid": boolean;
  readonly "aria-describedby"?: string;
}

export interface FieldProps {
  readonly label: string;
  /** The words after the label of a field that may stay empty, "(optional)" in English. */
  readonly optional?: string;
  /** What is wrong, in words. */
  readonly error?: string | undefined;
  readonly className?: string;
  readonly children: (control: FieldControl) => ReactNode;
}

export interface FieldErrorProps {
  readonly id: string;
  /** What is wrong, in words. */
  readonly children: string | undefined;
}

/** Always there: a screen reader misses words that arrive together with their live region. */
export function FieldError({ id, children }: FieldErrorProps): ReactElement {
  const invalid = children !== undefined;
  return (
    <p
      id={id}
      role="alert"
      className={cx("text-label text-danger-text", invalid && "mt-2 flex items-center gap-1.5")}
    >
      {invalid && <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />}
      {children}
    </p>
  );
}

export function Field({ label, optional, error, className, children }: FieldProps): ReactElement {
  const id = useId();
  const errorId = `${id}-error`;
  const invalid = error !== undefined;

  return (
    <div className={cx("font-semibold text-head", className)}>
      <label id={labelIdFor(id)} htmlFor={id} className="mb-2 block">
        {label}
        {optional !== undefined && (
          <>
            {" "}
            <span className="text-quiet">{optional}</span>
          </>
        )}
      </label>
      {children({ id, "aria-invalid": invalid, ...(invalid && { "aria-describedby": errorId }) })}
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}
