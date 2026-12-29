"use client";
import { useRef, useState, type ReactElement, type SubmitEvent } from "react";
import { useCompanyName } from "../../company-name";
import { saveCompanyName } from "../../company-name/store";
import { ProductPicture } from "../ProductPicture";
import { illustrationStyle } from "../style";
import { MarketingSurface } from "./MarketingParts";
import { officeProblem } from "./forms";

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
function StartForm({ company }: { readonly company: string }): ReactElement {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const companyField = useRef<HTMLInputElement>(null);
  const emailField = useRef<HTMLInputElement>(null);
  function submit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    const problem = officeProblem(company, email);
    if (problem) {
      setError(problem.message);
      (problem.field === "company" ? companyField : emailField).current?.focus();
      return;
    }
    setError("Sign-up is not connected yet. No code was sent.");
  }
  return (
    <form className="fm" noValidate method="post" onSubmit={submit}>
      <label>
        Company name
        <input
          id="n-co"
          ref={companyField}
          maxLength={28}
          autoComplete="organization"
          value={company}
          onChange={(event) => {
            saveCompanyName(event.target.value);
          }}
        />
      </label>
      <label>
        Email address (personal or work)
        <input
          id="n-e"
          ref={emailField}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
          }}
        />
      </label>
      <button className="b" type="submit">
        Continue
      </button>
      <p className="err" role="alert">
        {error}
      </p>
    </form>
  );
}

export function StartPage(): ReactElement {
  const company = useCompanyName();
  return (
    <MarketingSurface>
      <section className="solo" style={illustrationStyle({ "--c": "#F3CF76" })}>
        <div className="l">
          <OfficeSteps step={0} />
          <h1>Put your name above the door</h1>
          <p className="lead">Start with Free. Choose a plan as your team grows.</p>
          <StartForm company={company} />
        </div>
        <div className="p">
          <OfficeDoor company={company} />
        </div>
      </section>
    </MarketingSurface>
  );
}
