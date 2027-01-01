"use client";

import { useTranslations } from "next-intl";
import { useState, type ReactElement } from "react";
import { SIGN_IN } from "../../../../components/wp/access/addresses";
import { AskLink, LinkSent, type LinkProblem } from "../../../../components/wp/access/ResetPassword";
import { toast } from "../../../../components/wp/ui";
import { answerOf, client, goTo, waitOf } from "../requests";
import { useWait } from "../use-wait";

const SECONDS_BETWEEN_LINKS = 30;

export function ForgotPage(): ReactElement {
  const t = useTranslations("resetPassword");
  const [sentTo, setSentTo] = useState<string>();
  const [isBusy, setIsBusy] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [blocked, block] = useWait();
  const [wait, startWait] = useWait();

  const ask = async (email: string): Promise<void> => {
    setIsBusy(true);
    setHasFailed(false);
    const answer = await answerOf(client().POST("/auth/reset-link", { body: { email } }));
    setIsBusy(false);
    const seconds = waitOf(answer);
    if (seconds !== undefined) block(seconds);
    else if (answer?.response.ok) {
      if (sentTo !== undefined) toast({ text: t("resent") });
      setSentTo(email);
      startWait(SECONDS_BETWEEN_LINKS);
    } else setHasFailed(true);
  };

  const problemNow = (): LinkProblem | undefined => {
    if (blocked > 0) return { kind: "too-many", seconds: blocked };
    return hasFailed ? { kind: "failed" } : undefined;
  };
  if (sentTo === undefined)
    return <AskLink problem={problemNow()} isBusy={isBusy} onAsk={(email) => void ask(email)} />;
  return (
    <LinkSent
      email={sentTo}
      wait={Math.max(wait, blocked)}
      problem={problemNow()}
      onResend={() => void ask(sentTo)}
      onBack={() => {
        goTo(SIGN_IN);
      }}
    />
  );
}
