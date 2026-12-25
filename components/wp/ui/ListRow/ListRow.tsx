import type { ComponentProps, ReactElement, ReactNode } from "react";
import { cx } from "../cx";
import { ON_COLOUR } from "../on-colour";

// The lime stays at night, so what stands on it must not follow the theme.
const SELECTED = cx("bg-room-open-workspace", ON_COLOUR);

export interface ListRowProps extends Omit<ComponentProps<"button">, "children" | "title"> {
  readonly icon: ReactNode;
  readonly title: string;
  /** The quieter second line, from the caller so it can be Arabic. */
  readonly detail?: string;
  /** The row the person is on now; only one row of a list has it. */
  readonly selected?: boolean;
}

export function ListRow({
  icon,
  title,
  detail,
  selected = false,
  type = "button",
  className,
  ...props
}: ListRowProps): ReactElement {
  return (
    <button
      {...props}
      type={type}
      // Not `aria-pressed`: picking the row again does not take the choice away.
      aria-current={selected ? "true" : undefined}
      className={cx(
        "wp-tap flex w-full cursor-pointer items-center gap-3 rounded-2xl px-2.5 py-2 text-start",
        // Inside the row, because the ink outline of a selected row would vanish on a dark page.
        "outline-head focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:cursor-default disabled:opacity-40",
        selected ? SELECTED : "text-head enabled:hover:bg-hover",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cx(
          "flex size-10 shrink-0 items-center justify-center rounded-2xl [&>svg]:size-5",
          selected ? "bg-surface" : "bg-surface2",
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{title}</span>
        {detail !== undefined && (
          <span className={cx("block truncate text-label text-quiet", selected && "opacity-70")}>
            {detail}
          </span>
        )}
      </span>
    </button>
  );
}
