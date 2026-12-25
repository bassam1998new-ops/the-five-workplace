"use client";

import * as Primitive from "@radix-ui/react-radio-group";
import type { ReactElement } from "react";
import { cx } from "../cx";
import { OPTION, Thumb, TRACK } from "../Pill";

export interface SegmentedPillProps {
  /** Names the group for a screen reader. */
  readonly label: string;
  readonly options: readonly { readonly value: string; readonly label: string }[];
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  readonly disabled?: boolean;
  readonly className?: string;
}

export function SegmentedPill({
  label,
  options,
  value,
  className,
  ...props
}: SegmentedPillProps): ReactElement {
  return (
    <Primitive.Root {...props} value={value} aria-label={label} className={cx(TRACK, className)}>
      <Thumb count={options.length} at={options.findIndex((option) => option.value === value)} />
      {options.map((option) => (
        <Primitive.Item key={option.value} value={option.value} className={OPTION}>
          {option.label}
        </Primitive.Item>
      ))}
    </Primitive.Root>
  );
}
