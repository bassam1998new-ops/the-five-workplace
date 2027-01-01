import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, type ReactElement, type ReactNode } from "react";
import { Checkbox, FieldError } from "../../ui";
import { SIGN_IN } from "../addresses";
import { EmailField } from "../EmailField";
import { PasswordPair } from "../PasswordPair";
import { TextLink } from "../TextLink";
import type { FieldsProps } from "./SignUp";
import { isPrivateMail } from "./sign-up-form";

function Terms({ form, wordsOf, onType }: FieldsProps): ReactElement {
  const t = useTranslations("signUp");
  const id = useId();
  const error = wordsOf("agrees");
  // In their own tab, so what was typed here stays.
  const page = (href: string) => (words: ReactNode) => (
    <TextLink href={href} target="_blank" rel="noopener">
      {words}
    </TextLink>
  );
  return (
    <div>
      <div className="flex items-center gap-2.5 text-label text-head">
        <Checkbox
          id={id}
          aria-labelledby={`${id}-words`}
          aria-describedby={`${id}-error`}
          aria-invalid={error !== undefined}
          checked={form.agrees}
          onCheckedChange={(checked) => {
            onType({ agrees: checked === true });
          }}
        />
        <label id={`${id}-words`} htmlFor={id}>
          {t.rich("agree", { terms: page("/terms"), privacy: page("/privacy") })}
        </label>
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

interface LoginFieldsProps extends FieldsProps {
  /** The address has an account already, so the way in is beside the error. */
  readonly isTaken: boolean;
}

/** What the person signs in with, and the terms. */
export function LoginFields({ isTaken, ...fields }: LoginFieldsProps): ReactElement {
  const { form, wordsOf, onType } = fields;
  const t = useTranslations("signUp");
  const signIn = useTranslations("signIn");
  const emailError = wordsOf("email");
  const wantsWorkMail =
    form.accountType === "company" && emailError === undefined && isPrivateMail(form.email);
  return (
    <>
      <div>
        <EmailField
          value={form.email}
          error={emailError}
          onType={(email) => {
            onType({ email });
          }}
        />
        {isTaken && (
          <p className="mt-1 text-label">
            <TextLink href={SIGN_IN}>{t("signInInstead")}</TextLink>
          </p>
        )}
        {wantsWorkMail && (
          <p className="mt-2 flex items-center gap-1.5 text-label text-quiet">
            <Info aria-hidden="true" className="size-4 shrink-0" />
            {t("workMail")}
          </p>
        )}
      </div>
      <PasswordPair
        label={signIn("password")}
        password={form.password}
        again={form.again}
        errors={{ password: wordsOf("password"), again: wordsOf("again") }}
        onType={onType}
      />
      <Terms {...fields} />
    </>
  );
}
