import type { ComponentProps, ReactElement } from "react";

const LOOK =
  "wp-ring cursor-pointer rounded-md font-semibold text-head underline decoration-current/35 underline-offset-4 hover:decoration-current";

/** Underlined words that open another page. */
export function TextLink(props: Omit<ComponentProps<"a">, "className">): ReactElement {
  return <a {...props} className={LOOK} />;
}

/** The same words where pressing them does something on this page. */
export function TextButton(props: Omit<ComponentProps<"button">, "className" | "type">): ReactElement {
  return <button {...props} type="button" className={LOOK} />;
}
