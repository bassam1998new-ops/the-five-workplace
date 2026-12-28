import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";
import "../site.css";
import buttonStyles from "../button.module.css";
import styles from "./not-found.module.css";

const QUIET_BUTTON_CLASS = [buttonStyles["button"], styles["quiet"]].filter(Boolean).join(" ");

/** What a visitor sees at an address that has no page. The page frame supplies `<main>`. */
export function NotFound(): ReactElement {
  return (
    <header className={styles["hero"]}>
      <Image
        className={styles["picture"]}
        src="/site/media/a-lost.webp"
        width={1800}
        height={1013}
        alt="An empty clay room with an open door, a chair and a signpost"
        sizes="(max-width: 860px) 150vw, 98vw"
        loading="eager"
        fetchPriority="high"
      />
      <div className={styles["wrap"]}>
        <div className={styles["content"]}>
          <h1 className={styles["heading"]}>This room is empty</h1>
          <p className={styles["lead"]}>The page has moved or never had a desk here.</p>
          <div className={styles["actions"]}>
            <Link className={buttonStyles["button"]} href="/">
              Back to the front desk
            </Link>
            <Link className={QUIET_BUTTON_CLASS} href="/help">
              Get help
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
