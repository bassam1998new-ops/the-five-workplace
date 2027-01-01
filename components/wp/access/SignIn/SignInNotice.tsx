import { TriangleAlert, WifiOff } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Notice } from "../../ui";
import { FORGOT } from "../addresses";
import { TextLink } from "../TextLink";

export type SignInProblem =
  | { readonly kind: "wrong" | "failed" | "offline" }
  /** Counts down while the page is open. */
  | { readonly kind: "too-many"; readonly seconds: number };

export const minutesIn = (seconds: number): number => Math.ceil(seconds / 60);

export function SignInNotice({ problem }: { readonly problem: SignInProblem }): ReactElement {
  const t = useTranslations("signIn");
  if (problem.kind === "offline") return <Notice icon={<WifiOff />}>{t("offline")}</Notice>;
  return (
    <Notice tone="bad" icon={<TriangleAlert />}>
      {problem.kind === "too-many"
        ? t.rich("tooMany", {
            minutes: minutesIn(problem.seconds),
            reset: (words) => <TextLink href={FORGOT}>{words}</TextLink>,
          })
        : t(problem.kind)}
    </Notice>
  );
}
