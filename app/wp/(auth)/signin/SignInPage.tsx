"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactElement } from "react";
import { COMPANY_SIGN_IN } from "../../../../components/wp/access/addresses";
import { CheckEmail, type CodeProblem } from "../../../../components/wp/access/CheckEmail";
import { SignIn, type SignInProblem } from "../../../../components/wp/access/SignIn";
import { Notice, toast } from "../../../../components/wp/ui";
import { goTo } from "../requests";
import { useOnline } from "../use-online";
import { useWait } from "../use-wait";
import { sendCode, signInWithCode, signInWithPassword, type SignInResult } from "./sign-in-requests";

type Trouble = "wrong" | "failed" | "too-many" | "too-many-codes";

/** What the two pages show of one try after the other. */
function useTries() {
  const isOnline = useOnline();
  const [isBusy, setIsBusy] = useState(false);
  const [trouble, setTrouble] = useState<Trouble>();
  const [seconds, wait] = useWait();

  const fail = (next: Trouble, waitFor = 0): void => {
    setTrouble(next);
    wait(waitFor);
  };
  const signIn = async (request: Promise<SignInResult>): Promise<void> => {
    setIsBusy(true);
    setTrouble(undefined);
    const result = await request;
    // The button stays busy until the next page is there.
    if (result.kind === "in") {
      goTo(result.next);
      return;
    }
    setIsBusy(false);
    fail(result.kind, result.kind === "too-many" ? result.seconds : 0);
  };

  const problemNow = (): CodeProblem | undefined => {
    if (!isOnline) return { kind: "offline" };
    if (trouble === "too-many" || trouble === "too-many-codes")
      return seconds > 0 ? { kind: trouble, seconds } : undefined;
    return trouble && { kind: trouble };
  };
  return {
    isBusy,
    problem: problemNow(),
    fail,
    signIn,
    clear: () => {
      setTrouble(undefined);
    },
  };
}

const onSignInPage = (problem: CodeProblem | undefined): SignInProblem | undefined =>
  problem?.kind === "too-many-codes" ? undefined : problem;

export function SignInPage({ passwordIsNew }: { readonly passwordIsNew: boolean }): ReactElement {
  const t = useTranslations("signIn");
  const reset = useTranslations("resetPassword");
  const [email, setEmail] = useState("");
  const [asksCode, setAsksCode] = useState(false);
  const { isBusy, problem, fail, signIn, clear } = useTries();

  const askCode = async (address: string, isAgain: boolean): Promise<void> => {
    setEmail(address);
    clear();
    const result = await sendCode(address);
    if (result.kind === "failed") {
      fail("failed");
      return;
    }
    setAsksCode(true);
    if (result.kind === "too-many") fail("too-many-codes", result.seconds);
    else if (isAgain) toast({ text: t("codeResent") });
  };

  if (asksCode) {
    return (
      <CheckEmail
        email={email}
        problem={problem}
        isBusy={isBusy}
        onCode={(code) => void signIn(signInWithCode(email, code))}
        onResend={() => void askCode(email, true)}
        onChangeEmail={() => {
          clear();
          setAsksCode(false);
        }}
      />
    );
  }
  return (
    <SignIn
      email={email}
      problem={onSignInPage(problem)}
      news={
        passwordIsNew && (
          <Notice tone="good" icon={<Check />}>
            {reset("updated")}
          </Notice>
        )
      }
      isBusy={isBusy}
      onCompany={() => {
        goTo(COMPANY_SIGN_IN);
      }}
      onCode={(address) => void askCode(address, false)}
      onSignIn={(address, password) => {
        setEmail(address);
        void signIn(signInWithPassword(address, password));
      }}
    />
  );
}
