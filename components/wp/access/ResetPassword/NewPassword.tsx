import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactElement, type SubmitEvent } from "react";
import { Button, Notice } from "../../ui";
import { AccountFrame } from "../AccountFrame";
import { BackToSignIn } from "../BackToSignIn";
import { PasswordPair, passwordErrorsOf } from "../PasswordPair";

export interface NewPasswordProps {
  readonly hasFailed?: boolean;
  readonly isBusy?: boolean;
  readonly onSave: (password: string) => void;
}

/** Set a new password, from the link in the email. */
export function NewPassword({ hasFailed = false, isBusy = false, onSave }: NewPasswordProps): ReactElement {
  const t = useTranslations("resetPassword");
  const [typed, setTyped] = useState({ password: "", again: "" });
  const [wasSent, setWasSent] = useState(false);
  const { password, again } = passwordErrorsOf(typed);

  const submit = (event: SubmitEvent): void => {
    event.preventDefault();
    setWasSent(true);
    if (password === undefined && again === undefined) onSave(typed.password);
  };

  return (
    <AccountFrame art="/wp/access/lock.webp" title={t("newTitle")}>
      {hasFailed && (
        <Notice tone="bad" icon={<TriangleAlert />}>
          {t("notUpdated")}
        </Notice>
      )}
      <form noValidate className="grid gap-4" onSubmit={submit}>
        <PasswordPair
          {...typed}
          label={t("password")}
          errors={wasSent ? { password: password && t(password), again: again && t(again) } : {}}
          onType={(part) => {
            setTyped((before) => ({ ...before, ...part }));
          }}
        />
        <Button variant="main" type="submit" loading={isBusy}>
          {t(isBusy ? "updating" : "update")}
        </Button>
      </form>
      <BackToSignIn />
    </AccountFrame>
  );
}
