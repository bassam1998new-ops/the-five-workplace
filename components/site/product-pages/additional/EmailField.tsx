import type { ReactElement, RefObject } from "react";

interface EmailFieldProps {
  readonly id: string;
  readonly field: RefObject<HTMLInputElement | null>;
  readonly email: string;
  /** While the address is on its way it may not change, or the code would be checked against another one. */
  readonly sending: boolean;
  readonly onEmail: (email: string) => void;
}

export function EmailField({ id, field, email, sending, onEmail }: EmailFieldProps): ReactElement {
  return (
    <label>
      Email address (personal or work)
      <input
        id={id}
        ref={field}
        type="email"
        autoComplete="email"
        value={email}
        readOnly={sending}
        onChange={(event) => {
          onEmail(event.target.value);
        }}
      />
    </label>
  );
}
