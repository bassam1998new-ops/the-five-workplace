import { TriangleAlert, WifiOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, type ReactElement } from "react";
import { Notice } from "../../ui";
import { minutesIn } from "../SignIn";

/** `new-code`: the code was too old, so another one is on its way. */
export type SignUpProblem =
  | { readonly kind: "failed" | "offline" | "new-code" }
  /** Counts down while the page is open. */
  | { readonly kind: "too-many-codes" | "too-many-tries"; readonly seconds: number };

function useWords(problem: SignUpProblem): string {
  const t = useTranslations("signUp");
  const signIn = useTranslations("signIn");
  switch (problem.kind) {
    case "failed":
      return t("failed");
    case "offline":
      return t("offline");
    case "new-code":
      return t("codeOld");
    case "too-many-codes":
      return signIn("tooManyCodes", { minutes: minutesIn(problem.seconds) });
    case "too-many-tries":
      return t("tooManyTries", { minutes: minutesIn(problem.seconds) });
  }
}

export function SignUpNotice({ problem }: { readonly problem: SignUpProblem }): ReactElement {
  const words = useWords(problem);
  const refused = useRef<HTMLDivElement>(null);

  // The button is at the end of a long form, so an answer above the form would be out of sight.
  useEffect(() => {
    refused.current?.scrollIntoView({ block: "center" });
  }, [problem.kind]);

  return problem.kind === "offline" ? (
    <Notice icon={<WifiOff />}>{words}</Notice>
  ) : (
    <Notice ref={refused} tone="bad" icon={<TriangleAlert />}>
      {words}
    </Notice>
  );
}
