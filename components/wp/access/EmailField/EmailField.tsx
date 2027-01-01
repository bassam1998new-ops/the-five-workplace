import { useTranslations } from "next-intl";
import { useState, type ReactElement } from "react";
import { tidyEmail } from "../../../../lib/wp/shared/email";
import { Field, Input } from "../../ui";

type EmailError = "emailMissing" | "emailInvalid" | "noCompanySignIn";

export interface EmailEntry {
  readonly typed: string;
  /** What is wrong, in words. */
  readonly error: string | undefined;
  readonly type: (typed: string) => void;
  readonly refuse: (error: EmailError) => void;
  /** The address to use. Without one, the field says what is missing. */
  readonly read: () => string | undefined;
}

export function useEmail(before = ""): EmailEntry {
  const t = useTranslations("signIn");
  const [typed, setTyped] = useState(before);
  const [error, setError] = useState<EmailError>();
  return {
    typed,
    error: error && t(error),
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

export interface EmailFieldProps {
  readonly value: string;
  /** What is wrong, in words. */
  readonly error: string | undefined;
  readonly onType: (typed: string) => void;
}

export function EmailField({ value, error, onType }: EmailFieldProps): ReactElement {
  const t = useTranslations("signIn");
  return (
    <Field label={t("email")} error={error}>
      {(control) => (
        <Input
          {...control}
          type="email"
          name="email"
          autoComplete="username"
          placeholder={t("emailExample")}
          value={value}
          onChange={({ target }) => {
            onType(target.value);
          }}
        />
      )}
    </Field>
  );
}
