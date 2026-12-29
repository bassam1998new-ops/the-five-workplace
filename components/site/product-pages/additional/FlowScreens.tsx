"use client";
import {
  useRef,
  useState,
  type ReactElement,
  type SubmitEvent,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import { validEmail } from "./forms";
import { ProductPicture } from "../ProductPicture";
import { illustrationStyle } from "../style";
import { useCycle } from "../examples/use-cycle";

interface CodeProps {
  readonly email: string;
  readonly signup: boolean;
  readonly status: string;
  readonly onVerify: (code: string) => void;
  readonly onChangeEmail: () => void;
  readonly onResend?: () => void;
}
function applyDigits(digits: string[], value: string, index: number) {
  const chars = value
    .replace(/[^0-9]/gu, "")
    .slice(0, 6 - index)
    .split("");
  const next = digits.slice();
  if (!chars.length) {
    next[index] = "";
  } else {
    chars.forEach((digit, offset) => {
      next[index + offset] = digit;
    });
  }
  return { next, count: chars.length };
}

function VerificationDigits({ onVerify }: Pick<CodeProps, "onVerify">): ReactElement {
  const [digits, setDigits] = useState(() => Array<string>(6).fill(""));
  const fields = useRef<(HTMLInputElement | null)[]>([]);
  function apply(value: string, index: number): void {
    const { next, count } = applyDigits(digits, value, index);
    setDigits(next);
    const complete = next.every(Boolean);
    if (complete) {
      onVerify(next.join(""));
    } else if (count) {
      fields.current[Math.min(index + count, 5)]?.focus();
    }
  }
  function paste(event: ClipboardEvent<HTMLInputElement>, index: number): void {
    event.preventDefault();
    apply(event.clipboardData.getData("text"), index);
  }
  function key(event: KeyboardEvent<HTMLInputElement>, index: number): void {
    if (event.key === "Backspace" && !digits[index] && index > 0) fields.current[index - 1]?.focus();
  }
  return (
    <div className="code" role="group" aria-label="Six-digit code">
      {digits.map((digit, index) => (
        <input
          key={`otp-${String(index + 1)}`}
          ref={(node) => {
            fields.current[index] = node;
          }}
          id={`otp-${String(index + 1)}`}
          inputMode="numeric"
          aria-label={`Digit ${String(index + 1)}`}
          autoComplete={index === 0 ? "one-time-code" : "off"}
          value={digit}
          onChange={(event) => {
            apply(event.target.value, index);
          }}
          onPaste={(event) => {
            paste(event, index);
          }}
          onKeyDown={(event) => {
            key(event, index);
          }}
        />
      ))}
    </div>
  );
}
export function VerificationScreen({
  email,
  signup,
  status,
  onVerify,
  onChangeEmail,
  onResend,
}: CodeProps): ReactElement {
  return (
    <>
      <h1>{signup ? "Check your email" : "Enter the code"}</h1>
      <p className="lead">
        {signup ? "Enter the code we sent to " : "Sent to "}
        {email}
      </p>
      <div className="fm">
        <VerificationDigits onVerify={onVerify} />
        <p role="status">{status}</p>
      </div>
      {!signup && onResend && (
        <>
          <button type="button" className="lnk" onClick={onResend}>
            Send a new code
          </button>
          {"  "}
        </>
      )}
      <button type="button" className="lnk" onClick={onChangeEmail}>
        Change the email
      </button>
    </>
  );
}
interface InviteProps {
  readonly error: string;
  readonly onInvites: (emails: readonly string[]) => void;
  readonly onLater: () => void;
}
export function InviteColleaguesScreen({ error, onInvites, onLater }: InviteProps): ReactElement {
  const [emails, setEmails] = useState(() => Array<string>(3).fill(""));
  const [problem, setProblem] = useState("");
  const fields = useRef<(HTMLInputElement | null)[]>([]);
  function submit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    const bad = emails.findIndex((email) => email.trim() && !validEmail(email));
    if (bad >= 0) {
      setProblem("Check this email address.");
      fields.current[bad]?.focus();
      return;
    }
    setProblem("");
    onInvites(emails.map((email) => email.trim()).filter(Boolean));
  }
  return (
    <>
      <h1>Who sits with you?</h1>
      <p className="lead">They get an email with a link to the front door.</p>
      <form className="fm" noValidate method="post" onSubmit={submit}>
        {emails.map((email, index) => (
          <label key={`colleague-${String(index + 1)}`}>
            Colleague {index + 1}
            <input
              id={`t-${String(index + 1)}`}
              type="email"
              autoComplete="off"
              ref={(node) => {
                fields.current[index] = node;
              }}
              value={email}
              onChange={(event) => {
                setEmails((current) => current.map((value, i) => (i === index ? event.target.value : value)));
              }}
            />
          </label>
        ))}
        <button className="b" type="submit">
          Invite and continue
        </button>
        <p role="alert" className="err">
          {problem || error}
        </p>
      </form>
      <button type="button" className="lnk" onClick={onLater}>
        Do this later
      </button>
    </>
  );
}
export function WelcomeBackScreen({ deskHref }: { readonly deskHref: string }): ReactElement {
  return (
    <>
      <h1 tabIndex={-1}>Welcome back</h1>
      <p className="lead">Dina kept your desk as you left it.</p>
      <Link className="b" href={deskHref}>
        Go to my desk
      </Link>
    </>
  );
}
const ARRIVAL_DELAYS = [3000, 3000, 3000, 3000, 3000] as const;
const WELCOME_LINES = [
  {
    name: "Dina",
    x: 21.6,
    y: 50,
    words: "Welcome! This is your front desk. Share a meeting or an explicitly chosen item by link.",
  },
  { name: "Dina", x: 33.6, y: 75, words: "This desk is yours." },
  { name: "Atlas", x: 29.2, y: 41, words: "Hi, I do the research. Give me a first task." },
  { name: "Dina", x: 53, y: 42, words: "You meet in here. I take the notes." },
  { name: "Dina", x: 38.5, y: 62, words: "These desks are for your team." },
] as const;
export function WelcomeOfficeScreen({
  company,
  inviteCount,
  deskHref,
}: {
  readonly company: string;
  readonly inviteCount: 0 | 1 | 2 | 3;
  readonly deskHref: string;
}): ReactElement {
  const { ref, index, playing } = useCycle(ARRIVAL_DELAYS);
  const current = WELCOME_LINES[index] ?? WELCOME_LINES[0];
  const invites = [
    "",
    "One invite is on the way. ",
    "Two invites are on the way. ",
    "Three invites are on the way. ",
  ] as const;
  return (
    <section className="home in">
      <div className="w">
        <h1 tabIndex={-1}>Welcome to {company}</h1>
        <p className="lead">{invites[inviteCount]}Choose the agents you need when you are ready.</p>
        <Link className="b" href={deskHref}>
          Go to my desk
        </Link>
      </div>
      <div className="hq" ref={ref} data-playing={playing}>
        <ProductPicture
          file="eve.webp"
          width={2400}
          height={1350}
          alt="Your new office from above: Dina at the front desk, agents at work and free desks for the team"
          eager
        />
        <div
          className="say2"
          key={index}
          style={illustrationStyle({
            left: `clamp(14%, ${String(current.x)}%, 86%)`,
            top: `${String(current.y)}%`,
          })}
        >
          <small>{current.name}</small>
          {index === 4 && inviteCount > 0 ? "We keep these desks for the people you invited." : current.words}
        </div>
      </div>
    </section>
  );
}
