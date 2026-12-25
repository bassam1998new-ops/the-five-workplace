"use client";

import * as Primitive from "@radix-ui/react-tabs";
import type { ReactElement, ReactNode } from "react";
import { OPTION, Thumb, TRACK } from "../Pill";

export interface TabsProps {
  /** Names the list of tabs for a screen reader. */
  readonly label: string;
  readonly tabs: readonly { readonly value: string; readonly label: string; readonly content: ReactNode }[];
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  readonly className?: string;
}

export function Tabs({ label, tabs, value, onValueChange, className }: TabsProps): ReactElement {
  return (
    <Primitive.Root value={value} onValueChange={onValueChange} className={className}>
      <Primitive.List aria-label={label} className={TRACK}>
        <Thumb count={tabs.length} at={tabs.findIndex((tab) => tab.value === value)} />
        {tabs.map((tab) => (
          <Primitive.Trigger key={tab.value} value={tab.value} className={OPTION}>
            {tab.label}
          </Primitive.Trigger>
        ))}
      </Primitive.List>
      {tabs.map((tab) => (
        <Primitive.Content
          key={tab.value}
          value={tab.value}
          className="mt-3 outline-head focus-visible:outline-2"
        >
          {tab.content}
        </Primitive.Content>
      ))}
    </Primitive.Root>
  );
}
