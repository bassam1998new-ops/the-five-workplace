"use client";

import Image from "next/image";
import { useId, type ReactElement } from "react";
import "../site.css";
import { CompanyName, useCompanyName } from "../company-name";
import styles from "./last-call.module.css";

interface LastCallProps {
  /** The panel's heading, which is different on every page. */
  readonly heading: string;
}

/** The last call panel at the bottom of every page. */
export function LastCall({ heading }: LastCallProps): ReactElement {
  const headingId = useId();
  const companyName = useCompanyName();

  return (
    <section className={styles["panel"]} aria-labelledby={headingId}>
      <div className={styles["content"]}>
        <div className={styles["go"]}>
          <h2 id={headingId} className={styles["heading"]}>
            {heading}
          </h2>
          <CompanyName id="co-end" className={styles["form"]} />
        </div>
        <div className={styles["arch"]}>
          <div className={styles["sign"]}>{companyName.trim() || "Your company"}</div>
          <Image
            className={styles["dina"]}
            src="/site/media/dina-wave.webp"
            width={520}
            height={520}
            alt="Dina waves from an open doorway"
            loading="lazy"
            sizes="(max-width: 760px) 67vw, 277px"
          />
        </div>
      </div>
    </section>
  );
}
