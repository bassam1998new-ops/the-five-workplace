import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Button } from "../../ui";
import type { Company } from "./company";

const TINTS = ["bg-room-focus-booths", "bg-room-team-desks", "bg-room-garden", "bg-room-lounge"];

/** The design's own building. It fills its square, which an icon of the library does not. */
function Building(): ReactElement {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-full fill-none stroke-current stroke-[1.9] [stroke-linecap:round] [stroke-linejoin:round]"
    >
      <path d="M5 21V5l8-2v18M13 9h6v12M3 21h18M8 8h2M8 12h2M8 16h2M16 13h.01M16 17h.01" />
    </svg>
  );
}

interface CompanyRowProps {
  readonly company: Company;
  /** Its place in the list, for the colour of its sign. */
  readonly place: number;
  /** While another row is busy, none of them can be pressed. */
  readonly disabled: boolean;
  readonly turningOn: boolean;
  readonly onOpen: () => void;
  readonly onTurnOn: () => void;
}

function useDetail({ role, isOwner, otherProducts }: Company): string {
  const words = useTranslations("chooseCompany");
  const roles = useTranslations("access.roles");
  if (role !== null) return words("inside", { role: roles(role) });
  const [product] = otherProducts;
  if (!isOwner) return words("outside", { role: roles("member") });
  return product === undefined
    ? words("outside", { role: roles("owner") })
    : words("otherProduct", { role: roles("owner"), product });
}

export function CompanyRow({
  company,
  place,
  disabled,
  turningOn,
  onOpen,
  onTurnOn,
}: CompanyRowProps): ReactElement {
  const t = useTranslations("chooseCompany");
  const detail = useDetail(company);
  const canTurnOn = company.role === null && company.isOwner;
  const closed = company.role === null && !company.isOwner;
  const about = (
    <>
      <span
        aria-hidden="true"
        className={`size-10.5 shrink-0 overflow-hidden rounded-[14px] text-signal-ink ${
          closed ? "bg-room-game-corner" : (TINTS[place % TINTS.length] ?? "")
        }`}
      >
        <Building />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-head">{company.name}</span>
        <span className="block truncate text-caption text-quiet">{detail}</span>
      </span>
    </>
  );
  if (canTurnOn) {
    return (
      <div className="flex items-center gap-3 py-2">
        {about}
        <Button size="sm" disabled={disabled} loading={turningOn} onClick={onTurnOn}>
          {t("turnOn")}
        </Button>
      </div>
    );
  }
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onOpen}
      className="wp-tap wp-ring flex w-full cursor-pointer items-center gap-3 rounded-inner py-2 text-start disabled:cursor-default"
    >
      {about}
      <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-head rtl:rotate-180" />
    </button>
  );
}
