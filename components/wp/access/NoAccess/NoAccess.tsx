import { House, LockKeyhole } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Button } from "../../ui";
import { AccountFrame } from "../AccountFrame";

/** `ended`: they worked there until now. `never`: they are in the company, and Workplace is not for them yet. */
export type NoAccessReason =
  | { readonly why: "ended"; readonly company: string }
  | { readonly why: "never"; readonly company: string; readonly ownerName: string | null }
  | { readonly why: "no-company" };

export interface NoAccessProps {
  readonly reason: NoAccessReason;
  readonly onChoose: () => void;
  readonly onCreate: () => void;
  readonly onSignOut: () => void;
}

function useWords(reason: NoAccessReason): { readonly title: string; readonly line?: string | undefined } {
  const t = useTranslations("noAccess");
  switch (reason.why) {
    case "ended":
      return { title: t("ended", { company: reason.company }), line: t("endedLine") };
    case "never":
      return {
        title: t("never", { company: reason.company }),
        line: reason.ownerName === null ? undefined : t("neverLine", { owner: reason.ownerName }),
      };
    case "no-company":
      return { title: t("noCompany"), line: t("noCompanyLine") };
  }
}

/** 4.3 You don't have access. */
export function NoAccess({ reason, onChoose, onCreate, onSignOut }: NoAccessProps): ReactElement {
  const access = useTranslations("access");
  const newCompany = useTranslations("newCompany");
  const hasCompany = reason.why !== "no-company";
  const Sign = hasCompany ? LockKeyhole : House;
  return (
    <AccountFrame {...useWords(reason)}>
      <span
        aria-hidden="true"
        className={`grid size-17.25 place-items-center rounded-[23px] text-signal-ink ${hasCompany ? "bg-room-focus-booths" : "bg-room-garden"}`}
      >
        <Sign className="size-7" />
      </span>
      <div className="grid gap-2">
        <Button variant="main" onClick={hasCompany ? onChoose : onCreate}>
          {hasCompany ? access("anotherCompany") : newCompany("create")}
        </Button>
        <Button onClick={onSignOut}>{access("signOut")}</Button>
      </div>
    </AccountFrame>
  );
}
