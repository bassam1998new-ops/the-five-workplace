"use client";
import { useEffect, useRef, useState, type ReactElement, type SubmitEvent } from "react";
import { useCompanyName } from "../../company-name";
import { saveCompanyName } from "../../company-name/store";
import { ProductPicture } from "../ProductPicture";
import { illustrationStyle } from "../style";
import { CodeStep } from "./CodeStep";
import { EmailField } from "./EmailField";
import { InviteColleaguesScreen, WelcomeOfficeScreen } from "./FlowScreens";
import { MarketingSurface } from "./MarketingParts";
import { askCode, openOffice } from "./account-requests";
import { officeProblem } from "./forms";
import { useStepFocus } from "./use-step-focus";

const DOOR_OPENS_MS = 1000;

export function OfficeDoor({ company }: { readonly company: string }): ReactElement {
  return (
    <div className="arch">
      <div key={company} className="sign">
        {company.trim() || "Your company"}
      </div>
      <ProductPicture
        file="dina-wave.webp"
        width={520}
        height={520}
        alt="Dina waves from an open doorway"
        eager
        sizes="430px"
      />
    </div>
  );
}
function OfficeSteps({ step }: { readonly step: 0 | 1 | 2 }): ReactElement {
  return (
    <div className="dots" aria-label={`Step ${String(step + 1)} of 3`} role="img">
      {[0, 1, 2].map((index) => (
        <i key={index} className={index <= step ? "on" : undefined} />
      ))}
    </div>
  );
}
interface StartFormProps {
  readonly company: string;
  readonly email: string;
  readonly problem: string;
  readonly onEmail: (email: string) => void;
  /** Goes on with a correct name and email; answers with what went wrong, if anything did. */
  readonly onContinue: () => Promise<string>;
}

function StartForm({ company, email, problem, onEmail, onContinue }: StartFormProps): ReactElement {
  const [error, setError] = useState(problem);
  const [sending, setSending] = useState(false);
  const companyField = useRef<HTMLInputElement>(null);
  const emailField = useRef<HTMLInputElement>(null);
  async function submit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (sending) return;
    const wrong = officeProblem(company, email);
    if (wrong) {
      setError(wrong.message);
      (wrong.field === "company" ? companyField : emailField).current?.focus();
      return;
    }
    setSending(true);
    setError(await onContinue());
    setSending(false);
  }
  return (
    <form
      className="fm"
      noValidate
      method="post"
      onSubmit={(event) => {
        void submit(event);
      }}
    >
      <label>
        Company name
        <input
          id="n-co"
          ref={companyField}
          maxLength={28}
          autoComplete="organization"
          value={company}
          readOnly={sending}
          onChange={(event) => {
            saveCompanyName(event.target.value);
          }}
        />
      </label>
      <EmailField id="n-e" field={emailField} email={email} sending={sending} onEmail={onEmail} />
      <button className="b" type="submit">
        Continue
      </button>
      <p className="err" role="alert">
        {error}
      </p>
    </form>
  );
}

type Step = "name" | "code" | "team" | "door" | "office";

interface OfficeStart {
  readonly step: Step;
  readonly email: string;
  readonly problem: string;
  readonly setEmail: (email: string) => void;
  readonly setStep: (step: Step) => void;
  readonly goOn: () => Promise<string>;
  readonly signedIn: () => Promise<void>;
}

/** Name, code, office. A person whose office did not open keeps the sign-in and needs no second code. */
function useOfficeStart(company: string): OfficeStart {
  const [step, setStep] = useState<Step>("name");
  const [email, setEmail] = useState("");
  const [problem, setProblem] = useState("");
  const [signedInAs, setSignedInAs] = useState("");

  async function open(): Promise<string> {
    const opened = await openOffice(company.trim());
    if (!opened.ok) {
      if (opened.signedOut) setSignedInAs("");
      return opened.message;
    }
    setStep("team");
    return "";
  }
  return {
    step,
    email,
    problem,
    setEmail,
    setStep,
    goOn: async () => {
      if (signedInAs === email.trim()) return open();
      const asked = await askCode(email.trim(), true);
      if (!asked.ok) return asked.message;
      setProblem("");
      setStep("code");
      return "";
    },
    signedIn: async () => {
      setSignedInAs(email.trim());
      const failed = await open();
      if (failed === "") return;
      setProblem(failed);
      setStep("name");
    },
  };
}

function StartSteps({ company, start }: { readonly company: string; readonly start: OfficeStart }) {
  const [inviteProblem, setInviteProblem] = useState("");
  const { step, email } = start;
  function openTheDoor(): void {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    start.setStep(calm ? "office" : "door");
  }
  if (step === "name") {
    return (
      <>
        <OfficeSteps step={0} />
        <h1>Put your name above the door</h1>
        <p className="lead">Start with Free. Choose a plan as your team grows.</p>
        <StartForm
          company={company}
          email={email}
          problem={start.problem}
          onEmail={start.setEmail}
          onContinue={start.goOn}
        />
      </>
    );
  }
  if (step === "code") {
    return (
      <>
        <OfficeSteps step={1} />
        <CodeStep
          email={email.trim()}
          signup
          onSignedIn={start.signedIn}
          onChangeEmail={() => {
            start.setStep("name");
          }}
        />
      </>
    );
  }
  return (
    <>
      <OfficeSteps step={2} />
      <InviteColleaguesScreen
        error={inviteProblem}
        onInvites={(emails) => {
          if (emails.length === 0) openTheDoor();
          else setInviteProblem("Invites are not connected yet. No email was sent.");
        }}
        onLater={openTheDoor}
      />
    </>
  );
}

export function StartPage(): ReactElement {
  const company = useCompanyName();
  const start = useOfficeStart(company);
  const { step, setStep } = start;
  const box = useStepFocus<HTMLDivElement>(step);
  useEffect(() => {
    if (step !== "door") return;
    const opened = setTimeout(() => {
      setStep("office");
    }, DOOR_OPENS_MS);
    return () => {
      clearTimeout(opened);
    };
  }, [step, setStep]);
  return (
    <MarketingSurface>
      <div ref={box}>
        {step === "office" ? (
          <WelcomeOfficeScreen company={company.trim()} inviteCount={0} deskHref="/wp" />
        ) : (
          <section
            className={step === "door" ? "solo open" : "solo"}
            style={illustrationStyle({ "--c": "#F3CF76" })}
          >
            <div className="l">
              <StartSteps company={company} start={start} />
            </div>
            <div className="p">
              <OfficeDoor company={company} />
            </div>
          </section>
        )}
      </div>
    </MarketingSurface>
  );
}
