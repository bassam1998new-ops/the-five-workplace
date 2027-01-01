import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ReactElement, type SubmitEvent } from "react";
import { Button, Notice } from "../../ui";
import { AccountFrame } from "../AccountFrame";
import { SIGN_IN } from "../addresses";
import { OtherWays, type OtherWaysProps } from "../OtherWays";
import { TextLink } from "../TextLink";
import { LoginFields } from "./LoginFields";
import { EMPTY_SIGN_UP, errorsOf, type Refusal, type SignUpForm } from "./sign-up-form";
import { SignUpNotice, type SignUpProblem } from "./SignUpNotice";
import { WhoFields } from "./WhoFields";

export interface FieldsProps {
  readonly form: SignUpForm;
  /** What is wrong with a field, in words. */
  readonly wordsOf: (field: Exclude<keyof SignUpForm, "accountType">) => string | undefined;
  readonly onType: (part: Partial<SignUpForm>) => void;
}

export interface SignUpProps extends OtherWaysProps {
  /** What was sent before, when the person comes back from the code page. */
  readonly before?: SignUpForm | undefined;
  readonly problem?: SignUpProblem | undefined;
  readonly refusal?: Refusal | undefined;
  readonly isBusy?: boolean;
  readonly onCreate: (form: SignUpForm) => void;
}

/** The form, and what is wrong with it once the person tried to send it. */
function useForm({ before, refusal, onCreate }: Pick<SignUpProps, "before" | "refusal" | "onCreate">) {
  const t = useTranslations();
  const page = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState(before ?? EMPTY_SIGN_UP);
  const [sent, setSent] = useState(before);
  const errors = new Map(sent === undefined ? [] : errorsOf(form));
  if (refusal && form[refusal.field] === sent?.[refusal.field]) errors.set(refusal.field, refusal.error);

  // The form is longer than the window, so the first field to change may be out of sight.
  useEffect(() => {
    page.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [sent, refusal]);

  const fields: FieldsProps = {
    form,
    wordsOf: (field) => {
      const error = errors.get(field);
      return error && t(error);
    },
    onType: (part) => {
      setForm((old) => ({ ...old, ...part }));
    },
  };
  return {
    page,
    fields,
    wrongFields: errors.size,
    isTaken: errors.get("email") === "signUp.emailTaken",
    submit: (event: SubmitEvent): void => {
      event.preventDefault();
      setSent(form);
      if (errorsOf(form).size === 0) onCreate(form);
    },
  };
}

/** Sign up with an email and a password. */
export function SignUp({
  before,
  problem,
  refusal,
  isBusy = false,
  onCreate,
  ...ways
}: SignUpProps): ReactElement {
  const t = useTranslations("signUp");
  const signIn = useTranslations("signIn");
  const { page, fields, wrongFields, isTaken, submit } = useForm({ before, refusal, onCreate });
  return (
    <AccountFrame
      title={t("title")}
      line={t("line")}
      switchesLanguage
      aside={
        <>
          <span className="text-quiet">{t("haveAccount")}</span>{" "}
          <TextLink href={SIGN_IN}>{signIn("signIn")}</TextLink>
        </>
      }
    >
      {problem !== undefined && <SignUpNotice problem={problem} />}
      {wrongFields > 1 && (
        <Notice tone="bad" icon={<TriangleAlert />}>
          {t("manyWrong", { count: wrongFields })}
        </Notice>
      )}
      <OtherWays {...ways} />
      <form ref={page} noValidate className="grid gap-4" onSubmit={submit}>
        <WhoFields {...fields} />
        <LoginFields {...fields} isTaken={isTaken} />
        <Button
          variant="main"
          type="submit"
          loading={isBusy}
          disabled={problem?.kind === "offline" || problem?.kind === "too-many-codes"}
        >
          {t(isBusy ? "creating" : "create")}
        </Button>
      </form>
    </AccountFrame>
  );
}
