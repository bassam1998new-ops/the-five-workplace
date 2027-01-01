import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { SIGN_IN } from "../addresses";
import { TextLink } from "../TextLink";

export function BackToSignIn(): ReactElement {
  const t = useTranslations("signIn");
  return (
    <p className="text-center text-label">
      <TextLink href={SIGN_IN}>{t("back")}</TextLink>
    </p>
  );
}
