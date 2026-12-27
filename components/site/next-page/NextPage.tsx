import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactElement } from "react";
import "../site.css";
import styles from "./next-page.module.css";

interface NextPageProps {
  readonly href: string;
  readonly title: string;
  /** The strip's background, a CSS colour. */
  readonly colour: string;
  readonly line?: string;
  readonly picture?: { readonly src: string; readonly width: number; readonly height: number };
}

/** The strip at the bottom of a page that leads to the next one. */
export function NextPage({ href, title, colour, line, picture }: NextPageProps): ReactElement {
  return (
    <Link href={href} className={styles["strip"]} style={{ "--strip": colour } as CSSProperties}>
      {picture && (
        <Image {...picture} alt="" sizes="(max-width: 1280px) 58vw, 720px" className={styles["picture"]} />
      )}
      <div className={styles["words"]}>
        <h2 className={styles["title"]}>
          {title}{" "}
          <svg
            className={styles["arrow"]}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 12h16M13 5l7 7-7 7" />
          </svg>
        </h2>
        {line !== undefined && <p className={styles["line"]}>{line}</p>}
      </div>
    </Link>
  );
}
