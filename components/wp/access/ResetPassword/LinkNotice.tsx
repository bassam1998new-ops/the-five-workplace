import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Notice } from "../../ui";
import { minutesIn } from "../SignIn";

/** Why no link was sent: too many were asked for, or the sending failed. */
export type LinkProblem =
  { readonly kind: "failed" } | { readonly kind: "too-many"; readonly seconds: number };

export function LinkNotice({ problem }: { readonly problem: LinkProblem }): ReactElement {
  const t = useTranslations("resetPassword");
  return (
    <Notice tone="bad" icon={<TriangleAlert />}>
      {problem.kind === "failed" ? t("notSent") : t("tooManyLinks", { minutes: minutesIn(problem.seconds) })}
    </Notice>
  );
}
