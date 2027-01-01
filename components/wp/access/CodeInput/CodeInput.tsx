import type { ReactElement } from "react";

export const CODE_LENGTH = 6;
const PLACES = Array.from({ length: CODE_LENGTH }, (_, place) => place);

export interface CodeInputProps {
  readonly label: string;
  readonly code: string;
  readonly onCode: (code: string) => void;
  readonly isWrong?: boolean;
  readonly describedBy?: string;
}

const LINE = {
  wrong: "inset-ring-2 inset-ring-red",
  next: "group-focus-within:inset-ring-[2.5px] group-focus-within:inset-ring-head",
  plain: "",
};

function lineOf(place: number, code: string, isWrong: boolean): keyof typeof LINE {
  if (isWrong) return "wrong";
  return place === Math.min(code.length, CODE_LENGTH - 1) ? "next" : "plain";
}

/** Six boxes over one real field, so a phone can fill in the code and a paste lands whole. */
export function CodeInput({
  label,
  code,
  onCode,
  isWrong = false,
  describedBy,
}: CodeInputProps): ReactElement {
  return (
    // Digits run from the left in Arabic too.
    <div dir="ltr" className="group relative w-fit">
      <div aria-hidden="true" className="flex gap-2">
        {PLACES.map((place) => (
          <span
            key={place}
            className={`grid h-14.75 w-12.5 place-items-center rounded-2xl bg-surface2 font-head text-[25px] font-bold text-head ${LINE[lineOf(place, code, isWrong)]}`}
          >
            {code[place]}
          </span>
        ))}
      </div>
      <input
        className="absolute inset-0 size-full cursor-text opacity-0"
        aria-label={label}
        aria-invalid={isWrong}
        aria-describedby={describedBy}
        inputMode="numeric"
        autoComplete="one-time-code"
        value={code}
        onChange={({ target }) => {
          onCode(target.value.replaceAll(/\D/gu, "").slice(0, CODE_LENGTH));
        }}
        // The boxes show no cursor, so typing always goes on at the end.
        onSelect={({ currentTarget }) => {
          currentTarget.setSelectionRange(code.length, code.length);
        }}
      />
    </div>
  );
}
