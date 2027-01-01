import { useTranslations } from "next-intl";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type SubmitEvent,
} from "react";
import { Button } from "../../ui";
import { CODE_LENGTH, CodeInput } from "./CodeInput";

export interface CodeFormProps {
  /** In words, when the last code was wrong. It goes away with the next digit. */
  readonly wrong?: string | undefined;
  /** The words on the button. */
  readonly button: string;
  readonly isBusy: boolean;
  readonly isDisabled?: boolean;
  /** Draws the button faint until the code is whole. Pressing it then says what is missing. */
  readonly waitsForCode?: boolean;
  /** Between the code and the button. */
  readonly children?: ReactNode;
  readonly onCode: (code: string) => void;
}

/** The code from an email, and the button that sends it. */
export function CodeForm({
  wrong,
  button,
  isBusy,
  isDisabled = false,
  waitsForCode = false,
  children,
  onCode,
}: CodeFormProps): ReactElement {
  const t = useTranslations("signIn");
  const errorId = useId();
  const form = useRef<HTMLFormElement>(null);
  const [code, setCode] = useState("");
  const [tried, setTried] = useState<string>();
  const isWhole = code.length === CODE_LENGTH;
  const error = isWhole ? wrong : t("codeShort");
  const shownError = code === tried ? error : undefined;

  // The page is only here for the code, so the person can type it at once.
  useEffect(() => {
    form.current?.querySelector("input")?.focus();
  }, []);

  const submit = (event: SubmitEvent): void => {
    event.preventDefault();
    setTried(code);
    if (isWhole) onCode(code);
  };

  return (
    <form ref={form} noValidate className="grid gap-4" onSubmit={submit}>
      <CodeInput
        label={t("code")}
        code={code}
        onCode={setCode}
        isWrong={shownError !== undefined}
        describedBy={errorId}
      />
      <p id={errorId} role="alert" className="text-label font-semibold text-danger-text empty:hidden">
        {shownError}
      </p>
      {children}
      <Button
        variant="main"
        type="submit"
        loading={isBusy}
        disabled={isDisabled}
        aria-disabled={waitsForCode && !isWhole}
      >
        {button}
      </Button>
    </form>
  );
}
