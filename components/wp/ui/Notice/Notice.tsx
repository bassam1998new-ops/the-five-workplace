import type { ComponentProps, ReactElement, ReactNode } from "react";
import { cx } from "../cx";

const TONES = {
  plain: "bg-surface2",
  good: "bg-green-soft",
  waiting: "bg-signal-butter text-signal-ink",
  bad: "bg-red-soft",
};

export interface NoticeProps extends ComponentProps<"div"> {
  readonly tone?: keyof typeof TONES;
  /** Drawn before the words and hidden from screen readers, which have the words. */
  readonly icon?: ReactNode;
  readonly action?: ReactNode;
}

/** One line that stays in the page: what went wrong or what to know, with the button that helps. */
export function Notice({
  tone = "plain",
  icon,
  action,
  className,
  children,
  ...props
}: NoticeProps): ReactElement {
  return (
    <div
      role={tone === "bad" ? "alert" : "status"}
      {...props}
      className={cx(
        "flex items-center gap-3.5 rounded-[22px] px-4.5 py-3.5 font-medium",
        TONES[tone],
        className,
      )}
    >
      {icon !== undefined && (
        <span aria-hidden="true" className="shrink-0 [&>svg]:size-5">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1 wrap-anywhere">{children}</span>
      {action}
    </div>
  );
}
