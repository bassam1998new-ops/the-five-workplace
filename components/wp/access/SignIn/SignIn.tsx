import { KeyRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactElement, type ReactNode, type SubmitEvent } from "react";
import { Button, Field, Input } from "../../ui";
import { AccountFrame } from "../AccountFrame";
import { FORGOT, START } from "../addresses";
import { EmailField, useEmail } from "../EmailField";
import { TextButton, TextLink } from "../TextLink";
import { clockOf } from "./clock";
import { SignInNotice, type SignInProblem } from "./SignInNotice";

export interface SignInProps {
  /** What was typed before, when the person comes back from the code page. */
  readonly email?: string;
  readonly problem?: SignInProblem | undefined;
  /** In place of a problem: what went well before the person came here. */
  readonly news?: ReactNode;
  readonly isBusy?: boolean;
  /** Left out while Google sign-in is switched off for The Five accounts. */
  readonly onGoogle?: () => void;
  readonly onCompany: () => void;
  readonly onCode: (email: string) => void;
  readonly onSignIn: (email: string, password: string) => void;
}

function OtherWays({ onGoogle, onCompany }: Pick<SignInProps, "onGoogle" | "onCompany">): ReactElement {
  const t = useTranslations("signIn");
  return (
    <div className="grid grid-cols-2 gap-2">
      <Button className="px-4!" disabled={onGoogle === undefined} onClick={onGoogle}>
        {t("google")}
      </Button>
      <Button className="px-4!" onClick={onCompany}>
        <KeyRound aria-hidden="true" className="size-4" />
        {t("company")}
      </Button>
    </div>
  );
}

interface PasswordEntry {
  readonly typed: string;
  readonly isMissing: boolean;
}

function Password({
  entry,
  isWrong,
  onType,
}: {
  readonly entry: PasswordEntry;
  readonly isWrong: boolean;
  readonly onType: (typed: string) => void;
}): ReactElement {
  const t = useTranslations("signIn");
  return (
    <Field label={t("password")} error={entry.isMissing ? t("passwordMissing") : undefined}>
      {(control) => (
        <Input
          {...control}
          aria-invalid={control["aria-invalid"] || isWrong}
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder={t("passwordExample")}
          value={entry.typed}
          onChange={({ target }) => {
            onType(target.value);
          }}
        />
      )}
    </Field>
  );
}

function SignInButton({ problem, isBusy }: Pick<SignInProps, "problem" | "isBusy">): ReactElement {
  const t = useTranslations("signIn");
  const wait = problem?.kind === "too-many" ? clockOf(problem.seconds) : undefined;
  return (
    <Button
      variant="main"
      type="submit"
      loading={isBusy}
      disabled={wait !== undefined || problem?.kind === "offline"}
    >
      {wait === undefined ? t(isBusy ? "signingIn" : "signIn") : t("againIn", { wait })}
    </Button>
  );
}

/** 4.4 and 4.5 Sign in. */
export function SignIn({
  email: before,
  problem,
  news,
  isBusy = false,
  onCode,
  onSignIn,
  ...ways
}: SignInProps): ReactElement {
  const t = useTranslations("signIn");
  const email = useEmail(before);
  const [password, setPassword] = useState<PasswordEntry>({ typed: "", isMissing: false });

  const submit = (event: SubmitEvent): void => {
    event.preventDefault();
    const address = email.read();
    if (password.typed === "") setPassword({ typed: "", isMissing: true });
    else if (address !== undefined) onSignIn(address, password.typed);
  };
  const askCode = (): void => {
    const address = email.read();
    if (address !== undefined) onCode(address);
  };

  return (
    <AccountFrame
      title={t("title")}
      line={t("line")}
      switchesLanguage
      aside={
        <>
          <span className="text-quiet">{t("newHere")}</span> <TextLink href={START}>{t("start")}</TextLink>
        </>
      }
    >
      {problem === undefined ? news : <SignInNotice problem={problem} />}
      <OtherWays {...ways} />
      <form noValidate className="grid gap-4" onSubmit={submit}>
        <EmailField entry={email} />
        <Password
          entry={password}
          isWrong={problem?.kind === "wrong"}
          onType={(typed) => {
            setPassword({ typed, isMissing: false });
          }}
        />
        <div className="flex flex-wrap justify-between gap-x-4 text-label">
          <TextButton onClick={askCode}>{t("codeInstead")}</TextButton>
          <TextLink href={FORGOT}>{t("forgot")}</TextLink>
        </div>
        <SignInButton problem={problem} isBusy={isBusy} />
      </form>
    </AccountFrame>
  );
}
