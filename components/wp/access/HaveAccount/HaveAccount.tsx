import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { SIGN_IN } from "../addresses";
import { TextLink } from "../TextLink";

/** In the top bar of the sign-up pages: the way in for who signed up before. */
export function HaveAccount(): ReactElement {
  const t = useTranslations("signUp");
  const signIn = useTranslations("signIn");
  return (
    <>
      <span className="text-quiet">{t("haveAccount")}</span>{" "}
      <TextLink href={SIGN_IN}>{signIn("signIn")}</TextLink>
    </>
  );
}
