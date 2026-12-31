import type { ReactElement, RefObject } from "react";

interface EmailFieldProps {
  readonly id: string;
  readonly field: RefObject<HTMLInputElement | null>;
  readonly email: string;
  readonly onEmail: (email: string) => void;
}

export function EmailField({ id, field, email, onEmail }: EmailFieldProps): ReactElement {
  return (
    <label>
      Email address (personal or work)
      <input
        id={id}
        ref={field}
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => {
          onEmail(event.target.value);
        }}
      />
    </label>
  );
}
