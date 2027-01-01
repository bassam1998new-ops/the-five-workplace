import { Check, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactElement, type SubmitEvent } from "react";
import { isGoodPassword } from "../../../../lib/wp/shared/new-password";
import { Button, Notice } from "../../ui";
import { AccountFrame } from "../AccountFrame";
import { PasswordField } from "../PasswordField";
import { BackToSignIn } from "../BackToSignIn";
import { PasswordChecks } from "./PasswordChecks";

export interface NewPasswordProps {
  readonly hasFailed?: boolean;
  readonly isBusy?: boolean;
  readonly onSave: (password: string) => void;
}

type Error = "passwordMissing" | "passwordWeak" | "againMissing" | "differ";

function errorsOf(password: string, again: string): { readonly password?: Error; readonly again?: Error } {
  if (password === "") return { password: "passwordMissing" };
  if (!isGoodPassword(password)) return { password: "passwordWeak" };
  if (again === "") return { again: "againMissing" };
  return again === password ? {} : { again: "differ" };
}

/** Set a new password, from the link in the email. */
export function NewPassword({ hasFailed = false, isBusy = false, onSave }: NewPasswordProps): ReactElement {
  const t = useTranslations("resetPassword");
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [isShown, setIsShown] = useState(false);
  const [wasSent, setWasSent] = useState(false);
  const errors = errorsOf(password, again);
  const wordsOf = (error: Error | undefined): string | undefined =>
    wasSent && error !== undefined ? t(error) : undefined;

  const submit = (event: SubmitEvent): void => {
    event.preventDefault();
    setWasSent(true);
    if (errors.password === undefined && errors.again === undefined) onSave(password);
  };

  return (
    <AccountFrame art="/wp/access/lock.webp" title={t("newTitle")}>
      {hasFailed && (
        <Notice tone="bad" icon={<TriangleAlert />}>
          {t("notUpdated")}
        </Notice>
      )}
      <form noValidate className="grid gap-4" onSubmit={submit}>
        <PasswordField
          label={t("password")}
          placeholder={t("passwordExample")}
          value={password}
          error={wordsOf(errors.password)}
          onType={setPassword}
          isShown={isShown}
          onShow={setIsShown}
        />
        <PasswordChecks password={password} />
        <PasswordField
          label={t("again")}
          placeholder={t("againExample")}
          value={again}
          error={wordsOf(errors.again)}
          onType={setAgain}
          isShown={isShown}
        />
        {again !== "" && again === password && (
          <p role="status" className="-mt-2 flex items-center gap-1.5 text-label font-medium text-green">
            <Check aria-hidden="true" className="size-4" />
            {t("match")}
          </p>
        )}
        <Button variant="main" type="submit" loading={isBusy}>
          {t(isBusy ? "updating" : "update")}
        </Button>
      </form>
      <BackToSignIn />
    </AccountFrame>
  );
}
