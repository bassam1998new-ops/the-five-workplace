"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, type ChangeEvent, type ReactElement, type SubmitEvent } from "react";
import "../site.css";
import styles from "./company-name.module.css";
import { currentCompanyName, saveCompanyName } from "./store";

interface CompanyNameProps {
  /** The input's id, for its label; every form on a page needs its own. */
  readonly id?: string | undefined;
  /** Placement from the page, such as the form's margin in the last call panel. */
  readonly className?: string | undefined;
}

/** The company name form. Its name stays for the whole tab and goes on to /start. */
export function CompanyName({ id, className }: CompanyNameProps): ReactElement {
  const router = useRouter();
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current !== null) inputRef.current.value = currentCompanyName();
  }, []);

  const change = (event: ChangeEvent<HTMLInputElement>): void => {
    saveCompanyName(event.target.value.trim());
  };

  const submit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const company = inputRef.current?.value.trim() ?? "";
    saveCompanyName(company);
    router.push("/start");
  };

  return (
    <form className={[styles["form"], className].filter(Boolean).join(" ")} noValidate onSubmit={submit}>
      <label className={styles["label"]} htmlFor={inputId}>
        Company name
      </label>
      <input
        ref={inputRef}
        id={inputId}
        className={styles["input"]}
        name="company"
        maxLength={28}
        autoComplete="organization"
        placeholder="Company name"
        onChange={change}
      />
      <button className={styles["button"]}>Open your office free</button>
    </form>
  );
}
