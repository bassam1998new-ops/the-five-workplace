"use client";

import { useRouter } from "next/navigation";
import { useId, type ChangeEvent, type ReactElement, type SubmitEvent } from "react";
import "../site.css";
import buttonStyles from "../button.module.css";
import styles from "./company-name.module.css";
import { saveCompanyName, useCompanyName } from "./store";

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
  const companyName = useCompanyName();

  const change = (event: ChangeEvent<HTMLInputElement>): void => {
    saveCompanyName(event.target.value);
  };

  const submit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    saveCompanyName(companyName);
    router.push("/start");
  };

  return (
    <form className={[styles["form"], className].filter(Boolean).join(" ")} noValidate onSubmit={submit}>
      <label className={styles["label"]} htmlFor={inputId}>
        Company name
      </label>
      <input
        id={inputId}
        className={styles["input"]}
        name="company"
        maxLength={28}
        autoComplete="organization"
        placeholder="Company name"
        value={companyName}
        onChange={change}
      />
      <button className={[buttonStyles["button"], styles["button"]].filter(Boolean).join(" ")}>
        Open your office free
      </button>
    </form>
  );
}
