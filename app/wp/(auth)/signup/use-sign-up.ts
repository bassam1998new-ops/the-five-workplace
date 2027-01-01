import { useLocale } from "next-intl";
import { useState } from "react";
import type { Refusal, SignUpForm, SignUpProblem } from "../../../../components/wp/access/SignUp";
import type { VerifyEmailProps } from "../../../../components/wp/access/VerifyEmail";
import { goTo } from "../requests";
import { useOnline } from "../use-online";
import { useWait } from "../use-wait";
import { finishAccount, startAccount, type Trouble } from "./sign-up-requests";

const SECONDS_BETWEEN_CODES = 30;

interface Step {
  readonly page: "form" | "code";
  readonly isBusy?: boolean;
  readonly code?: VerifyEmailProps["state"];
  readonly refusal?: Refusal;
  readonly trouble?: "failed" | "new-code" | "too-many-codes" | "too-many-tries";
}

interface SigningUp {
  readonly step: Step;
  readonly form: SignUpForm | undefined;
  readonly problem: SignUpProblem | undefined;
  /** Seconds until another code can be sent. */
  readonly wait: number;
  /** Goes up with each code that was sent. */
  readonly codesSent: number;
  readonly create: (form: SignUpForm) => void;
  readonly resend: () => void;
  readonly check: (code: string) => void;
  readonly changeEmail: () => void;
}

function problemOf({ trouble }: Step, seconds: number): SignUpProblem | undefined {
  if (trouble === "too-many-codes" || trouble === "too-many-tries")
    return seconds > 0 ? { kind: trouble, seconds } : undefined;
  return trouble && { kind: trouble };
}

/** What both requests can run into. */
function stepAfter(trouble: Trouble, stay: Step): Step {
  if (trouble.kind === "refused") return { page: "form", refusal: trouble.refusal };
  return trouble.kind === "too-many" ? stay : { page: stay.page, trouble: "failed" };
}

/** Signing up, from the form to the office. What was typed is kept here only, and is gone with the page. */
export function useSignUp(): SigningUp {
  const locale = useLocale();
  const isOnline = useOnline();
  const [step, setStep] = useState<Step>({ page: "form" });
  const [form, setForm] = useState<SignUpForm>();
  // A right code that waits for a better password.
  const [goodCode, setGoodCode] = useState<string>();
  const [codesSent, setCodesSent] = useState(0);
  const [wait, startWait] = useWait();
  const [blocked, block] = useWait();

  const fail = (trouble: Trouble, stay: Step): void => {
    if (trouble.kind === "too-many") block(trouble.seconds);
    setStep(stepAfter(trouble, stay));
  };

  const send = async (next: SignUpForm, page: Step["page"], trouble?: "new-code"): Promise<void> => {
    setStep({ page, isBusy: true });
    const result = await startAccount(next, locale);
    if (result.kind !== "sent") {
      fail(result, { page, trouble: "too-many-codes" });
      return;
    }
    setGoodCode(undefined);
    setCodesSent((count) => count + 1);
    startWait(SECONDS_BETWEEN_CODES);
    setStep({ page: "code", ...(trouble && { trouble }) });
  };

  const finish = async (next: SignUpForm, code: string, page: Step["page"]): Promise<void> => {
    setStep({ page, isBusy: true, code: "checking" });
    const result = await finishAccount(next, locale, code);
    if (result.kind === "open") {
      setStep({ page: "code", code: "opening" });
      goTo(result.next);
    } else if (result.kind === "code-wrong") setStep({ page: "code", code: "wrong" });
    else if (result.kind === "code-old") await send(next, "code", "new-code");
    else {
      if (result.kind === "refused" && result.refusal.field === "password") setGoodCode(code);
      fail(result, { page, trouble: "too-many-tries" });
    }
  };

  return {
    step,
    form,
    problem: isOnline ? problemOf(step, blocked) : { kind: "offline" },
    wait: step.trouble === "too-many-codes" ? Math.max(wait, blocked) : wait,
    codesSent,
    create: (next) => {
      const sameEmail = next.email === form?.email;
      setForm(next);
      void (goodCode !== undefined && sameEmail ? finish(next, goodCode, "form") : send(next, "form"));
    },
    resend: () => {
      if (form) void send(form, "code");
    },
    check: (code) => {
      if (form) void finish(form, code, "code");
    },
    changeEmail: () => {
      setStep({ page: "form" });
    },
  };
}
