import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, type ReactElement, type SubmitEvent } from "react";
import { Button, Notice } from "../../ui";
import { AccountFrame } from "../AccountFrame";
import { CODE_LENGTH, CodeInput } from "../CodeInput";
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
  const wrongId = useId();
  const [code, setCode] = useState("");
  const [tried, setTried] = useState("");
  const isWrong = problem?.kind === "wrong" && code === tried;
  const nothingSent = problem?.kind === "too-many-codes";

  const submit = (event: SubmitEvent): void => {
    event.preventDefault();
    if (code.length < CODE_LENGTH) return;
    setTried(code);
    onCode(code);
  };

  return (
    <AccountFrame
      title={t("checkEmail")}
      line={nothingSent ? undefined : t("codeSent", { email })}
      steps={["done", "now", "next"]}
    >
      {problem !== undefined && problem.kind !== "wrong" && <CodeNotice problem={problem} />}
      <form noValidate className="grid gap-4" onSubmit={submit}>
        <CodeInput label={t("code")} code={code} onCode={setCode} isWrong={isWrong} describedBy={wrongId} />
        <p id={wrongId} role="alert" className="text-label font-semibold text-danger-text empty:hidden">
          {isWrong && t("codeWrong")}
        </p>
        <Button variant="main" type="submit" loading={isBusy} disabled={!canTry(problem)}>
          {t(isBusy ? "signingIn" : "signIn")}
        </Button>
      </form>
      <div className="flex flex-wrap justify-between gap-x-4 text-label">
        <TextButton onClick={onChangeEmail}>{t("changeEmail")}</TextButton>
        {!nothingSent && <TextButton onClick={onResend}>{t("resendCode")}</TextButton>}
      </div>
    </AccountFrame>
  );
}
