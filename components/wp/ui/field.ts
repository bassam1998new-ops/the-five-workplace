/** What Input and Textarea share. */
export const FIELD =
  "wp-field w-full rounded-2xl px-4 text-body font-medium text-head placeholder:text-quiet disabled:opacity-40";

/** The id of a Field's label, for a control whose popup has to carry the same name. */
export const labelIdFor = (controlId: string): string => `${controlId}-label`;
