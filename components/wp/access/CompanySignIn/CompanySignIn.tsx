"use client";

import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Button } from "../../ui";
import { AccountFrame } from "../AccountFrame";
import { BackToSignIn } from "../BackToSignIn";
import { EmailField, useEmail } from "../EmailField";

/** Sign in with your company. No company has its own sign-in yet (AUTH-12), so every address gets that answer. */
export function CompanySignIn(): ReactElement {
  const t = useTranslations("signIn");
  const email = useEmail();
  return (
    <AccountFrame title={t("companyTitle")} line={t("companyLine")}>
      <form
        noValidate
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (email.read() !== undefined) email.refuse("noCompanySignIn");
        }}
      >
        <EmailField value={email.typed} error={email.error} onType={email.type} />
        <Button variant="main" type="submit">
          {t("continue")}
        </Button>
      </form>
      <BackToSignIn />
    </AccountFrame>
  );
}
