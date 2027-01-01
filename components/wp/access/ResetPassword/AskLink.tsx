import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Button } from "../../ui";
import { AccountFrame } from "../AccountFrame";
import { EmailField, useEmail } from "../EmailField";
import { BackToSignIn } from "../BackToSignIn";
import { LinkNotice, type LinkProblem } from "./LinkNotice";

export interface AskLinkProps {
  readonly problem?: LinkProblem | undefined;
  readonly isBusy?: boolean;
  readonly onAsk: (email: string) => void;
}

/** Forgot password: where should the link go. */
export function AskLink({ problem, isBusy = false, onAsk }: AskLinkProps): ReactElement {
  const t = useTranslations("resetPassword");
  const entry = useEmail();
  return (
    <AccountFrame title={t("title")} line={t("line")}>
      {problem !== undefined && <LinkNotice problem={problem} />}
      <form
        noValidate
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const email = entry.read();
          if (email !== undefined) onAsk(email);
        }}
      >
        <EmailField value={entry.typed} error={entry.error} onType={entry.type} />
        <Button variant="main" type="submit" loading={isBusy} disabled={problem?.kind === "too-many"}>
          {t(isBusy ? "sending" : "send")}
        </Button>
      </form>
      <BackToSignIn />
    </AccountFrame>
  );
}
