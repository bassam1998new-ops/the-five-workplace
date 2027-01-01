import { KeyRound } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Button } from "../../ui";

export interface OtherWaysProps {
  /** Left out while Google sign-in is switched off for The Five accounts. */
  readonly onGoogle?: () => void;
  readonly onCompany: () => void;
}

/** Without a password: with Google, or with the company's own sign-in. */
export function OtherWays({ onGoogle, onCompany }: OtherWaysProps): ReactElement {
  const t = useTranslations("signIn");
  return (
    <div className="grid grid-cols-2 gap-2">
      <Button className="px-4!" disabled={onGoogle === undefined} onClick={onGoogle}>
        {t("google")}
      </Button>
      <Button className="px-4!" onClick={onCompany}>
        <KeyRound aria-hidden="true" className="size-4" />
        {t("company")}
      </Button>
    </div>
  );
}
