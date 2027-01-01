import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Button } from "../../ui";
import { AccountFrame } from "../AccountFrame";
import { clockOf } from "../SignIn";
import { LinkNotice, type LinkProblem } from "./LinkNotice";

export interface LinkSentProps {
  readonly email: string;
  /** Seconds until the link can be sent again. */
  readonly wait: number;
  readonly problem?: LinkProblem | undefined;
  readonly onResend: () => void;
  readonly onBack: () => void;
}

/** Check your inbox. Says the same with and without an account. */
export function LinkSent({ email, wait, problem, onResend, onBack }: LinkSentProps): ReactElement {
  const t = useTranslations("resetPassword");
  const signIn = useTranslations("signIn");
  return (
    <AccountFrame
      art="/wp/access/plane.webp"
      title={t("sent")}
      line={t.rich("sentLine", {
        email,
        strong: (words) => <strong className="font-semibold text-head">{words}</strong>,
      })}
    >
      {problem !== undefined && <LinkNotice problem={problem} />}
      <div className="grid grid-cols-2 gap-2">
        <Button className="px-4!" disabled={wait > 0} onClick={onResend}>
          {wait > 0 ? t("resendIn", { wait: clockOf(wait) }) : t("resend")}
        </Button>
        <Button variant="main" className="px-4!" onClick={onBack}>
          {signIn("back")}
        </Button>
      </div>
    </AccountFrame>
  );
}
