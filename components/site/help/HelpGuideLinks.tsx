import Link from "next/link";
import type { ReactElement } from "react";
import { helpGuides } from "./content";
import styles from "../resources/resources.module.css";

export function HelpGuideLinks(): ReactElement {
  return (
    <nav className={["band w", styles["more"]].filter(Boolean).join(" ")} aria-label="Help guides" dir="ltr">
      <h2>Read the help guides</h2>
      <p className="lead">A closer look at how Workplace works.</p>
      <ul className={styles["grid"]}>
        {helpGuides.map(({ path, cardTitle, summary }) => (
          <li className={styles["cardItem"]} key={path}>
            <Link className={styles["card"]} href={path}>
              <div className={styles["cardWords"]}>
                <h3>{cardTitle}</h3>
                <p>{summary}</p>
                <span className={styles["read"]}>
                  Read the guide <span aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <p>
        Using The Five HR too? <Link href="/workplace-hr">See how Workplace and HR work together.</Link>
      </p>
    </nav>
  );
}
