"use client";
import { useRef, useState, type ReactElement } from "react";
import { VerificationScreen } from "./FlowScreens";
import { askCode, signIn } from "./account-requests";
import { useStepFocus } from "./use-step-focus";

interface CodeStepProps {
  readonly email: string;
  readonly signup: boolean;
  readonly onSignedIn: (offices: number) => void | Promise<void>;
  readonly onChangeEmail: () => void;
}

/** The six boxes with a real code behind them. A new attempt starts with empty boxes. */
export function CodeStep({ email, signup, onSignedIn, onChangeEmail }: CodeStepProps): ReactElement {
  const [status, setStatus] = useState("");
  const [attempt, setAttempt] = useState(0);
  const box = useStepFocus<HTMLDivElement>(String(attempt));
  // Until the answer is in, nothing else starts and the person stays here.
  const busy = useRef(false);
  async function alone(work: () => Promise<void>): Promise<void> {
    if (busy.current) return;
    busy.current = true;
    await work();
    busy.current = false;
  }
  function startOver(words: string): void {
    setStatus(words);
    setAttempt((count) => count + 1);
  }
  async function verify(code: string): Promise<void> {
    setStatus("Opening your office…");
    const signedIn = await signIn(email, code);
    if (signedIn.ok) await onSignedIn(signedIn.offices);
    else startOver(signedIn.message);
  }
  async function resend(): Promise<void> {
    const asked = await askCode(email, signup);
    startOver(asked.ok ? "A new code is on its way." : asked.message);
  }
  return (
    <div ref={box}>
      <VerificationScreen
        key={attempt}
        email={email}
        signup={signup}
        status={status}
        onVerify={(code) => {
          void alone(() => verify(code));
        }}
        onChangeEmail={() => {
          if (!busy.current) onChangeEmail();
        }}
        onResend={() => {
          void alone(resend);
        }}
      />
    </div>
  );
}
