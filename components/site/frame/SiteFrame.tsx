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

export function SiteMain({ children }: Children): ReactElement {
  return <main className={styles["main"]}>{children}</main>;
}
