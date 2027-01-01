import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Chip } from "../../ui";
import { AccountFrame } from "../AccountFrame";
import { SIGN_IN } from "../addresses";
import { CodeForm } from "../CodeInput";
import { clockOf } from "../SignIn";
import { SignUpNotice, type SignUpProblem } from "../SignUp";
import { TextButton, TextLink } from "../TextLink";

export interface VerifyEmailProps {
  readonly email: string;
  readonly problem?: SignUpProblem | undefined;
  /** `opening`: the code was right, and the office is on its way. */
  readonly state?: "ask" | "wrong" | "checking" | "opening";
  /** Seconds until another code can be sent. */
  readonly wait: number;
  readonly onCode: (code: string) => void;
  readonly onResend: () => void;
  readonly onChangeEmail: () => void;
}

const BUTTONS = { ask: "verify", wrong: "verify", checking: "verifying", opening: "opening" } as const;

/** Sign up: the code proves that the email is theirs. */
export function VerifyEmail({
  email,
  problem,
  state = "ask",
  wait,
  onCode,
  onResend,
  onChangeEmail,
}: VerifyEmailProps): ReactElement {
  const t = useTranslations("signUp");
  const signIn = useTranslations("signIn");
  const isOpen = state === "opening";
  return (
    <AccountFrame
      title={signIn("checkEmail")}
      line={t.rich("codeSent", {
        email,
        strong: (words) => <strong className="font-semibold text-head">{words}</strong>,
        change: (words) => <TextButton onClick={onChangeEmail}>{words}</TextButton>,
      })}
      aside={
        <>
          <span className="text-quiet">{t("haveAccount")}</span>{" "}
          <TextLink href={SIGN_IN}>{signIn("signIn")}</TextLink>
        </>
      }
    >
      {problem !== undefined && <SignUpNotice problem={problem} />}
      <CodeForm
        wrong={state === "wrong" ? t("codeWrong") : undefined}
        button={t(BUTTONS[state])}
        isBusy={state === "checking" || isOpen}
        isDisabled={problem?.kind === "offline" || problem?.kind === "too-many-tries"}
        waitsForCode
        onCode={onCode}
      >
        {isOpen && (
          <Chip tone="good" role="status" className="justify-self-start">
            <Check aria-hidden="true" className="size-4" />
            {t("verified")}
          </Chip>
        )}
      </CodeForm>
      {!isOpen && (
        <p className="text-center text-label text-quiet">
          {wait > 0 ? (
            t("resendIn", { wait: clockOf(wait) })
          ) : (
            <TextButton onClick={onResend}>{signIn("resendCode")}</TextButton>
          )}
        </p>
      )}
    </AccountFrame>
  );
}
