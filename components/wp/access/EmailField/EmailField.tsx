import { useTranslations } from "next-intl";
import { useState, type ReactElement } from "react";
import { tidyEmail } from "../../../../lib/wp/shared/email";
import { Field, Input } from "../../ui";

type EmailError = "emailMissing" | "emailInvalid" | "noCompanySignIn";

export interface EmailEntry {
  readonly typed: string;
  readonly error: EmailError | undefined;
  readonly type: (typed: string) => void;
  readonly refuse: (error: EmailError) => void;
  /** The address to use. Without one, the field says what is missing. */
  readonly read: () => string | undefined;
}

export function useEmail(before = ""): EmailEntry {
  const [typed, setTyped] = useState(before);
  const [error, setError] = useState<EmailError>();
  return {
    typed,
    error,
    type: (next) => {
      setTyped(next);
      setError(undefined);
    },
    refuse: setError,
    read: () => {
      const email = tidyEmail(typed);
      if (email === undefined) setError(typed.trim() === "" ? "emailMissing" : "emailInvalid");
      return email;
    },
  };
}

export function EmailField({ entry }: { readonly entry: EmailEntry }): ReactElement {
  const t = useTranslations("signIn");
  return (
    <Field label={t("email")} error={entry.error && t(entry.error)}>
      {(control) => (
        <Input
          {...control}
          type="email"
          name="email"
          autoComplete="username"
          placeholder={t("emailExample")}
          value={entry.typed}
          onChange={({ target }) => {
            entry.type(target.value);
          }}
        />
      )}
    </Field>
  );
}
