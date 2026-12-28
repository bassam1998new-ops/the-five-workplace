"use client";
import { useRef, useState, useSyncExternalStore, type ReactElement, type SubmitEvent } from "react";
import { ProductPicture } from "../ProductPicture";
import { MarketingSurface } from "./MarketingParts";
import { illustrationStyle } from "../style";
import { contactProblem, contactTopic } from "./forms";

function subscribeHash(callback: () => void): () => void {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}
const currentHash = () => window.location.hash;
const emptyHash = () => "";

export function ContactPage(): ReactElement {
  const hash = useSyncExternalStore(subscribeHash, currentHash, emptyHash);
  const [edit, setEdit] = useState<{ readonly hash: string; readonly value: string }>();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const message = edit?.hash === hash ? edit.value : contactTopic(hash);
  const fields = {
    name: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    message: useRef<HTMLTextAreaElement>(null),
  };
  function submit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    const problem = contactProblem(name, email, message);
    if (problem) {
      setError(problem.message);
      fields[problem.field].current?.focus();
      return;
    }
    setError("Contact is not connected yet. Your message was not sent.");
  }
  return (
    <MarketingSurface>
      <section className="solo" style={illustrationStyle({ "--c": "#CBE9D3" })}>
        <div className="l">
          <h1>Talk to a person</h1>
          <p className="lead">Questions, a bigger team or something that is not working.</p>
          <form className="fm" noValidate onSubmit={submit} method="post">
            <label>
              Your name
              <input
                ref={fields.name}
                id="c-n"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </label>
            <label>
              Work email
              <input
                ref={fields.email}
                id="c-e"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label>
              Message
              <textarea
                ref={fields.message}
                id="c-m"
                value={message}
                onChange={(event) => setEdit({ hash, value: event.target.value })}
              />
            </label>
            <button className="b" type="submit">
              Send message
            </button>
            <p className="err" role="alert">
              {error}
            </p>
          </form>
        </div>
        <div className="p">
          <ProductPicture
            file="a-help.webp"
            width={1800}
            height={1013}
            alt="A clay woman at a help desk hands a map to a visitor"
            eager
            sizes="(max-width: 860px) 100vw, 50vw"
          />
        </div>
      </section>
    </MarketingSurface>
  );
}
