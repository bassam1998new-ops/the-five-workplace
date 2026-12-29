import { isPublicMarketingPath } from "../../shared/site-routes.ts";

type Consent = "granted" | "denied" | "unavailable";

/** Implement only with an owner-approved, explicit analytics-consent UI and a dedicated web stream. */
interface Ga4Port {
  enable(measurementId: string): void;
  pageView(measurementId: string, pageLocation: string): void;
  disable(measurementId: string): void;
}

type Observe = (consent: Consent, pathname: string) => void;

/** No persistence, ID derivation, automatic pageviews, or replay of pre-consent navigation. */
export function observeGa4Consent(measurementId: string, port: Ga4Port): Observe {
  const valid = /^G-[A-Z0-9]{6,20}$/u.test(measurementId);
  let enabled = false;
  let previous: string | null = null;

  return (consent, pathname) => {
    const allowed = valid && consent === "granted" && isPublicMarketingPath(pathname);
    if (!allowed) {
      if (enabled) port.disable(measurementId);
      enabled = false;
      previous = null;
      return;
    }
    if (!enabled) {
      port.enable(measurementId);
      enabled = true;
    }
    if (previous === pathname) return;
    port.pageView(measurementId, new URL(pathname, "https://workplace.thefive.space").href);
    previous = pathname;
  };
}
