"use client";

import type { ReactElement } from "react";
import { COMPANY_SIGN_IN } from "../../../../components/wp/access/addresses";
import { SignUp } from "../../../../components/wp/access/SignUp";
import { VerifyEmail } from "../../../../components/wp/access/VerifyEmail";
import { goTo } from "../requests";
import { useSignUp } from "./use-sign-up";

export function SignUpPage(): ReactElement {
  const { step, form, problem, wait, codesSent, create, resend, check, changeEmail } = useSignUp();
  if (step.page === "code" && form) {
    return (
      <VerifyEmail
        // Empty boxes for each new code.
        key={codesSent}
        email={form.email.trim()}
        problem={problem}
        state={step.code ?? "ask"}
        wait={wait}
        onCode={check}
        onResend={resend}
        onChangeEmail={changeEmail}
      />
    );
  }
  return (
    <SignUp
      before={form}
      problem={problem}
      refusal={step.refusal}
      isBusy={step.isBusy ?? false}
      onCompany={() => {
        goTo(COMPANY_SIGN_IN);
      }}
      onCreate={create}
    />
  );
}
