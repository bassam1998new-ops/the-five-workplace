"use client";

import * as Primitive from "@radix-ui/react-select";
import type { ReactElement } from "react";
import { cx } from "../cx";
import { FIELD, labelIdFor } from "../field";
import { useWpPortal } from "../ThemeRoot";

const ICON = "size-4 shrink-0 fill-none stroke-current stroke-2";

/** Either the Select names itself, or a Field around it does and hands over the id. */
type SelectName =
  { readonly label: string; readonly id?: string } | { readonly label?: never; readonly id: string };

export type SelectProps = SelectName & {
  readonly options: readonly { readonly value: string; readonly label: string }[];
  readonly placeholder: string;
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly disabled?: boolean;
  readonly "aria-invalid"?: boolean;
  readonly "aria-describedby"?: string;
  readonly className?: string;
};

export function Select({
  label,
  id,
  options,
  placeholder,
  className,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  ...props
}: SelectProps): ReactElement {
  const portal = useWpPortal();
  return (
    <Primitive.Root {...props}>
      <Primitive.Trigger
        id={id}
        aria-label={label}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className={cx(
          FIELD,
          "flex h-12 cursor-pointer items-center justify-between gap-2 data-placeholder:text-quiet",
          className,
        )}
      >
        <Primitive.Value placeholder={placeholder} />
        <Primitive.Icon>
          <svg aria-hidden="true" viewBox="0 0 24 24" className={ICON}>
            <path d="M6 9l6 6 6-6" />
          </svg>
        </Primitive.Icon>
      </Primitive.Trigger>
      <Primitive.Portal container={portal}>
        <Primitive.Content
          aria-label={label}
          aria-labelledby={label === undefined ? labelIdFor(id) : undefined}
          position="popper"
          sideOffset={8}
          className="wp-rise z-50 max-h-(--radix-select-content-available-height) max-w-(--radix-select-content-available-width) min-w-(--radix-select-trigger-width) overflow-hidden rounded-menu bg-surface p-2 text-head shadow-lift"
        >
          <Primitive.Viewport>
            {options.map((option) => (
              <Primitive.Item
                key={option.value}
                value={option.value}
                className="flex min-h-row-h cursor-pointer items-center justify-between gap-2 rounded-row px-3 py-2 text-body wrap-anywhere outline-head focus-visible:outline-2 focus-visible:-outline-offset-2 data-highlighted:bg-tint pointer-coarse:min-h-row-h-touch"
              >
                <Primitive.ItemText>{option.label}</Primitive.ItemText>
                <Primitive.ItemIndicator>
                  <svg aria-hidden="true" viewBox="0 0 24 24" className={ICON}>
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                </Primitive.ItemIndicator>
              </Primitive.Item>
            ))}
          </Primitive.Viewport>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
