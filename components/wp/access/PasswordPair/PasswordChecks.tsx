import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { passwordChecks } from "../../../../lib/wp/shared/new-password";

const CHECKS = ["long", "bothCases", "numberOrSymbol"] as const;

/** The three checks, each turning green once the password passes it. */
export function PasswordChecks({ password }: { readonly password: string }): ReactElement {
  const t = useTranslations("resetPassword");
  const passed = passwordChecks(password);
  return (
    <ul aria-live="polite" className="-mt-1 flex flex-wrap gap-1.5">
      {CHECKS.map((check) => (
        <li
          key={check}
          className={`flex h-6 items-center gap-1.5 rounded-pill ps-1.5 pe-2.5 text-caption font-medium ${passed[check] ? "bg-green-soft text-head" : "bg-surface2 text-quiet"}`}
        >
          <span
            aria-hidden="true"
            className={`grid size-3 place-items-center rounded-pill ${passed[check] ? "bg-green text-signal-paper" : "inset-ring-[1.5px] inset-ring-current opacity-60"}`}
          >
            {passed[check] && <Check className="size-2.5" strokeWidth={4} />}
          </span>
          {t(check)}
        </li>
      ))}
    </ul>
  );
}
