import type { ReactElement } from "react";
import styles from "./footer.module.css";

/**
 * Not links while the apps are in neither store (owner): they look as drawn and open nothing.
 * Each becomes a link to its store listing once the listing exists.
 */
export function StoreBadges(): ReactElement {
  return (
    <div className={styles["stores"]}>
      <span className={styles["store"]}>
        <svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
          <path d="M12.152 6.896c-.948 0-2.415-1.078-3.960-1.040-2.040.027-3.910 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.090 1.013 1.454 2.208 3.090 3.792 3.039 1.520-.065 2.090-.987 3.935-.987 1.831 0 2.350.987 3.960.948 1.637-.026 2.676-1.480 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.220-4.857-.026-3.040 2.480-4.494 2.597-4.559-1.429-2.090-3.623-2.324-4.390-2.376-2-.156-3.675 1.090-4.610 1.090zM15.530 3.830c.843-1.012 1.400-2.427 1.245-3.830-1.207.052-2.662.805-3.532 1.818-.780.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
        </svg>
        <span className={styles["storeName"]}>
          <small className={styles["storeLead"]}>Download on the</small>
          App Store
        </span>
      </span>
      <span className={styles["store"]}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#00D0FF"
            d="M1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.600l11.155-11.087L1.337.924z"
          />
          <path
            fill="#00F076"
            d="M13.544 10.989l3.258-3.238L3.450.195a1.466 1.466 0 0 0-.946-.179l11.040 10.973z"
          />
          <path
            fill="#FF3A44"
            d="M13.544 13.056l-11 10.933c.298.036.612-.016.906-.183l13.324-7.540-3.230-3.210z"
          />
          <path
            fill="#FFD400"
            d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.490 1.490 0 0 1 0 2.594z"
          />
        </svg>
        <span className={styles["storeName"]}>
          <small className={styles["storeLead"]}>Get it on</small>
          Google Play
        </span>
      </span>
    </div>
  );
}
