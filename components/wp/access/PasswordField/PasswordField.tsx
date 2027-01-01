import { ArrowBigUpDash, Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type KeyboardEvent, type ReactElement } from "react";
import { Field, Input } from "../../ui";

export interface PasswordFieldProps {
  readonly label: string;
  readonly placeholder: string;
  readonly value: string;
  readonly error?: string | undefined;
  readonly onType: (password: string) => void;
  /** Both fields of a form show their words together, so the form keeps this. */
  readonly isShown: boolean;
  /** Left out on the second field: one button is enough. */
  readonly onShow?: (isShown: boolean) => void;
}

/** A field for a new password. */
export function PasswordField({
  label,
  placeholder,
  value,
  error,
  onType,
  isShown,
  onShow,
}: PasswordFieldProps): ReactElement {
  const t = useTranslations("resetPassword");
  const [capsLock, setCapsLock] = useState(false);
  const readCapsLock = (event: KeyboardEvent): void => {
    setCapsLock(event.getModifierState("CapsLock"));
  };
  const Icon = isShown ? EyeOff : Eye;
  return (
    <div>
      <Field label={label} error={error}>
        {(control) => (
          <span className="relative block">
            <Input
              {...control}
              className={onShow && "pe-12!"}
              type={isShown ? "text" : "password"}
              autoComplete="new-password"
              placeholder={placeholder}
              value={value}
              onKeyDown={readCapsLock}
              onKeyUp={readCapsLock}
              onChange={({ target }) => {
                onType(target.value);
              }}
            />
            {onShow && (
              <button
                type="button"
                aria-label={t(isShown ? "hide" : "show")}
                aria-pressed={isShown}
                className="absolute inset-y-0 end-2 my-auto grid size-8 cursor-pointer place-items-center rounded-lg text-quiet wp-ring hover:text-head"
                onClick={() => {
                  onShow(!isShown);
                }}
              >
                <Icon aria-hidden="true" className="size-4.5" />
              </button>
            )}
          </span>
        )}
      </Field>
      {capsLock && (
        <p className="mt-2 flex items-center gap-1.5 text-label text-quiet">
          <ArrowBigUpDash aria-hidden="true" className="size-4" />
          {t("capsLock")}
        </p>
      )}
    </div>
  );
}
