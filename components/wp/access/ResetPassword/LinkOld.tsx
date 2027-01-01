import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Button } from "../../ui";
import { AccountFrame } from "../AccountFrame";

export interface LinkOldProps {
  readonly onSendNew: () => void;
  readonly onBack: () => void;
}

/** 4.5 Reset link is old. */
export function LinkOld({ onSendNew, onBack }: LinkOldProps): ReactElement {
  const t = useTranslations("resetPassword");
  const signIn = useTranslations("signIn");
  return (
    <AccountFrame title={t("old")} line={t("oldLine")}>
      <div className="grid gap-2">
        <Button variant="main" onClick={onSendNew}>
          {t("sendNew")}
        </Button>
        <Button onClick={onBack}>{signIn("back")}</Button>
      </div>
    </AccountFrame>
  );
}
