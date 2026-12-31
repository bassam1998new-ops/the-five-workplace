"use client";
import Link from "next/link";
import { useRef, useState, type ReactElement, type SubmitEvent } from "react";
import { ProductPicture } from "../ProductPicture";
import { illustrationStyle } from "../style";
import { CodeStep } from "./CodeStep";
import { EmailField } from "./EmailField";
import { WelcomeBackScreen } from "./FlowScreens";
import { MarketingSurface } from "./MarketingParts";
import { askCode } from "./account-requests";
import { validEmail } from "./forms";
import { useStepFocus } from "./use-step-focus";

interface EmailStepProps {
  readonly email: string;
  readonly problem: string;
  readonly onEmail: (email: string) => void;
  readonly onSent: () => void;
}

function EmailStep({ email, problem, onEmail, onSent }: EmailStepProps): ReactElement {
  const [error, setError] = useState(problem);
  const [sending, setSending] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  async function submit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (sending) return;
    if (!validEmail(email)) {
      setError("Check the email address.");
      field.current?.focus();
      return;
    }
    setError("");
    setSending(true);
    const asked = await askCode(email.trim(), false);
    setSending(false);
    if (asked.ok) onSent();
    else setError(asked.message);
  }
  return (
    <>
      <h1>Good to see you</h1>
      <p className="lead">Sign in with your Five account. Use your personal or work email.</p>
      <form
        className="fm"
        noValidate
        method="post"
        onSubmit={(event) => {
          void submit(event);
        }}
      >
        <EmailField id="s-e" field={field} email={email} sending={sending} onEmail={onEmail} />
        <button className="b" type="submit">
          Send the code
        </button>
        <p className="err" role="alert">
          {error}
        </p>
      </form>
      <p>
        No office yet? <Link href="/start">Start free</Link>
      </p>
    </>
  );
}

function SignInSteps(): ReactElement {
  const [step, setStep] = useState<"email" | "code" | "welcome">("email");
  const [email, setEmail] = useState("");
  const [problem, setProblem] = useState("");
  const box = useStepFocus<HTMLDivElement>(step);
  return (
    <div className="l" ref={box}>
      {step === "email" && (
        <EmailStep
          email={email}
          problem={problem}
          onEmail={setEmail}
          onSent={() => {
            setStep("code");
          }}
        />
      )}
      {step === "code" && (
        <CodeStep
          email={email.trim()}
          signup={false}
          onSignedIn={(offices) => {
            setProblem(offices === 0 ? "There is no office for this email yet." : "");
            setStep(offices === 0 ? "email" : "welcome");
          }}
          onChangeEmail={() => {
            setProblem("");
            setStep("email");
          }}
        />
      )}
      {step === "welcome" && <WelcomeBackScreen deskHref="/wp" />}
    </div>
  );
}

export function SignInPage(): ReactElement {
  return (
    <MarketingSurface>
      <section className="solo" style={illustrationStyle({ "--c": "#D3CDF0" })}>
        <SignInSteps />
        <div className="p">
          <ProductPicture
            file="dina.webp"
            width={1920}
            height={1080}
            alt="Dina stands beside a meeting table"
            eager
            sizes="(max-width: 860px) 100vw, 50vw"
          />
        </div>
      </section>
    </MarketingSurface>
  );
}
