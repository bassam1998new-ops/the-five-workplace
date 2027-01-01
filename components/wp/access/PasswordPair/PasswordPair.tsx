import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactElement } from "react";
import { isGoodPassword } from "../../../../lib/wp/shared/new-password";
import { PasswordField } from "../PasswordField";
import { PasswordChecks } from "./PasswordChecks";

interface Typed {
  readonly password: string;
  readonly again: string;
}

interface PairErrors {
  readonly password?: "passwordMissing" | "passwordWeak";
  readonly again?: "againMissing" | "differ";
}

/** The second field is only looked at once the first is good. */
export function passwordErrorsOf({ password, again }: Typed): PairErrors {
  if (password === "") return { password: "passwordMissing" };
  if (!isGoodPassword(password)) return { password: "passwordWeak" };
  if (again === "") return { again: "againMissing" };
  return again === password ? {} : { again: "differ" };
}

export interface PasswordPairProps extends Typed {
  /** The name of the first field. */
  readonly label: string;
  /** What is wrong with each field, in words. */
  readonly errors: { readonly password?: string | undefined; readonly again?: string | undefined };
  readonly onType: (typed: Partial<Typed>) => void;
}

/** A new password, typed twice, with the three checks between. */
export function PasswordPair({ label, password, again, errors, onType }: PasswordPairProps): ReactElement {
  const t = useTranslations("resetPassword");
  const [isShown, setIsShown] = useState(false);
  return (
    <>
      <PasswordField
        label={label}
        placeholder={t("passwordExample")}
        value={password}
        error={errors.password}
        onType={(typed) => {
          onType({ password: typed });
        }}
        isShown={isShown}
        onShow={setIsShown}
      />
      <PasswordChecks password={password} />
      <PasswordField
        label={t("again")}
        placeholder={t("againExample")}
        value={again}
        error={errors.again}
        onType={(typed) => {
          onType({ again: typed });
        }}
        isShown={isShown}
      />
      {again !== "" && again === password && (
        <p role="status" className="-mt-2 flex items-center gap-1.5 text-label font-medium text-head">
          <Check aria-hidden="true" className="size-4 text-green" />
          {t("match")}
        </p>
      )}
    </>
  );
}
