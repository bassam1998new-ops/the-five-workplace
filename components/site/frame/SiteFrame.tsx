import type { ReactElement, ReactNode } from "react";
import "../../../lib/wp/design/fonts/wp-fonts.css";
import "../site.css";
import { Footer } from "../footer";
import { Header } from "../header";
import styles from "./site-frame.module.css";

interface Children {
  readonly children: ReactNode;
}

export function SiteFrame({ children }: Children): ReactElement {
  return (
    <div className={styles["frame"]} lang="en">
      <Header />
      {children}
      <Footer />
    </div>
  );
}

export function SiteMain({ children, className }: Children & { readonly className?: string }): ReactElement {
  return <main className={[styles["main"], className].filter(Boolean).join(" ")}>{children}</main>;
}
