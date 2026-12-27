import Link from "next/link";
import type { ReactElement } from "react";
import "../site.css";
import { CopyrightYear } from "./CopyrightYear";
import styles from "./footer.module.css";
import { COLUMNS, LEGAL_LINKS } from "./links";
import { StoreBadges } from "./StoreBadges";

/** The footer shared by every marketing page. */
export function Footer(): ReactElement {
  return (
    <footer className={styles["footer"]}>
      <div className={styles["grid"]}>
        <div className={styles["brand"]}>
          <span className={styles["logo"]} role="img" aria-label="The Five" />
          <p className={styles["tagline"]}>One office for your people and your AI agents.</p>
          <StoreBadges />
        </div>
        {COLUMNS.map((column) => (
          <div key={column.title}>
            <b className={styles["title"]}>{column.title}</b>
            <ul className={styles["list"]}>
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link className={styles["link"]} href={link.href}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className={styles["bottom"]}>
          <span className={styles["copyright"]}>
            © <CopyrightYear serverYear={new Date().getFullYear()} /> The Five
          </span>
          {LEGAL_LINKS.map((link) => (
            <Link key={link.href} className={styles["legal"]} href={link.href}>
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
