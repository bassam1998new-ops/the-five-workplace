import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Notice } from "../../ui";
import { AccountFrame } from "../AccountFrame";
import { CodeForm } from "../CodeInput";
import { SignInNotice, minutesIn, type SignInProblem } from "../SignIn";
import { TextButton } from "../TextLink";

/** `too-many-codes`: nothing was sent this time. */
export type CodeProblem = SignInProblem | { readonly kind: "too-many-codes"; readonly seconds: number };

export interface CheckEmailProps {
  readonly email: string;
  readonly problem?: CodeProblem | undefined;
  readonly isBusy?: boolean;
  readonly onCode: (code: string) => void;
  readonly onResend: () => void;
  readonly onChangeEmail: () => void;
}

function CodeNotice({ problem }: { readonly problem: CodeProblem }): ReactElement {
  const t = useTranslations("signIn");
  if (problem.kind !== "too-many-codes") return <SignInNotice problem={problem} />;
  return (
    <Notice tone="bad" icon={<TriangleAlert />}>
      {t("tooManyCodes", { minutes: minutesIn(problem.seconds) })}
    </Notice>
  );
}

const canTry = (problem: CodeProblem | undefined): boolean =>
  problem === undefined || problem.kind === "wrong" || problem.kind === "failed";

/** 4.4 Sign in with a code by email. */
export function CheckEmail({
  email,
  problem,
  isBusy = false,
  onCode,
  onResend,
  onChangeEmail,
}: CheckEmailProps): ReactElement {
  const t = useTranslations("signIn");
  const nothingSent = problem?.kind === "too-many-codes";

  return (
    <AccountFrame
      title={t("checkEmail")}
      line={nothingSent ? undefined : t("codeSent", { email })}
      steps={["done", "now", "next"]}
    >
      {problem !== undefined && problem.kind !== "wrong" && <CodeNotice problem={problem} />}
      <CodeForm
        wrong={problem?.kind === "wrong" ? t("codeWrong") : undefined}
        button={t(isBusy ? "signingIn" : "signIn")}
        isBusy={isBusy}
        isDisabled={!canTry(problem)}
        onCode={onCode}
      />
      <div className="flex flex-wrap justify-between gap-x-4 text-label">
        <TextButton onClick={onChangeEmail}>{t("changeEmail")}</TextButton>
        {!nothingSent && <TextButton onClick={onResend}>{t("resendCode")}</TextButton>}
      </div>
    </AccountFrame>
  );
}
