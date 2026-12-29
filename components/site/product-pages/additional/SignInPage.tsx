"use client";
import Link from "next/link";
import { useRef, useState, type ReactElement, type SubmitEvent } from "react";
import { ProductPicture } from "../ProductPicture";
import { illustrationStyle } from "../style";
import { MarketingSurface } from "./MarketingParts";
import { validEmail } from "./forms";

export function SignInPage(): ReactElement {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const field = useRef<HTMLInputElement>(null);
  function submit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!validEmail(email)) {
      setError("Check the email address.");
      field.current?.focus();
      return;
    }
    setError("Sign-in is not connected yet. No code was sent.");
  }
  return (
    <MarketingSurface>
      <section className="solo" style={illustrationStyle({ "--c": "#D3CDF0" })}>
        <div className="l">
          <h1>Good to see you</h1>
          <p className="lead">Sign in with your Five account. Use your personal or work email.</p>
          <form className="fm" noValidate method="post" onSubmit={submit}>
            <label>
              Email address (personal or work)
              <input
                id="s-e"
                ref={field}
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                }}
              />
            </label>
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
        </div>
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
