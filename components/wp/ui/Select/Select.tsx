"use client";

import * as Primitive from "@radix-ui/react-select";
import type { ReactElement } from "react";
import { cx } from "../cx";
import { FIELD } from "../field";
import { useWpPortal } from "../ThemeRoot";

const ICON = "size-4 shrink-0 fill-none stroke-current stroke-2";

export interface SelectProps {
  /** Names the field for a screen reader. */
  readonly label: string;
  readonly options: readonly { readonly value: string; readonly label: string }[];
  readonly placeholder: string;
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly disabled?: boolean;
  readonly "aria-invalid"?: boolean;
  readonly className?: string;
}

export function Select({
  label,
  options,
  placeholder,
  className,
  "aria-invalid": invalid,
  ...props
}: SelectProps): ReactElement {
  const portal = useWpPortal();
  return (
    <Primitive.Root {...props}>
      <Primitive.Trigger
        aria-label={label}
        aria-invalid={invalid}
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
          position="popper"
          sideOffset={8}
          className="wp-rise max-h-(--radix-select-content-available-height) w-(--radix-select-trigger-width) overflow-hidden rounded-menu bg-surface p-2 text-head shadow-lift"
        >
          <Primitive.Viewport>
            {options.map((option) => (
              <Primitive.Item
                key={option.value}
                value={option.value}
                className="flex min-h-row-h cursor-pointer items-center justify-between gap-2 rounded-row px-3 text-body outline-head focus-visible:outline-2 data-highlighted:bg-tint pointer-coarse:min-h-row-h-touch"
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
