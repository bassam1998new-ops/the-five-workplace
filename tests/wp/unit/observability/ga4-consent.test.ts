import { describe, expect, it, vi } from "vitest";
import { observeGa4Consent } from "../../../../lib/wp/observability/ui/ga4-consent";

const MEASUREMENT = "G-ABCDEF1234";

function fixture(measurement = MEASUREMENT) {
  const port = { enable: vi.fn(), disable: vi.fn(), pageView: vi.fn() };
  const observe = observeGa4Consent(measurement, port);
  return { observe, port };
}

describe("proposed GA4 explicit-consent boundary", () => {
  it("does not start or replay anything before explicit grant", () => {
    const { observe, port } = fixture();
    observe("unavailable", "/");
    observe("denied", "/teams");
    expect(port.enable).not.toHaveBeenCalled();
    expect(port.pageView).not.toHaveBeenCalled();
    observe("granted", "/workplace-hr");
    expect(port.enable).toHaveBeenCalledExactlyOnceWith(MEASUREMENT);
    expect(port.pageView).toHaveBeenCalledExactlyOnceWith(
      MEASUREMENT,
      "https://workplace.thefive.space/workplace-hr",
    );
  });

  it("deduplicates consecutive route observations but counts actual return navigation", () => {
    const { observe, port } = fixture();
    observe("granted", "/");
    observe("granted", "/");
    observe("granted", "/teams");
    observe("granted", "/");
    expect(port.enable).toHaveBeenCalledOnce();
    expect(port.pageView.mock.calls).toEqual([
      [MEASUREMENT, "https://workplace.thefive.space/"],
      [MEASUREMENT, "https://workplace.thefive.space/teams"],
      [MEASUREMENT, "https://workplace.thefive.space/"],
    ]);
  });

  it("withdraws or exits public scope without replay or continued sends", () => {
    const { observe, port } = fixture();
    observe("granted", "/");
    observe("denied", "/");
    observe("denied", "/teams");
    expect(port.disable).toHaveBeenCalledExactlyOnceWith(MEASUREMENT);
    expect(port.pageView).toHaveBeenCalledOnce();
    observe("granted", "/teams");
    observe("granted", "/signin");
    observe("granted", "/wp");
    expect(port.disable).toHaveBeenCalledTimes(2);
    expect(port.pageView).toHaveBeenCalledTimes(2);
  });

  it("cannot start for an invalid stream or arbitrary route", () => {
    const invalid = fixture("G-INVALID?query");
    invalid.observe("granted", "/");
    expect(invalid.port.enable).not.toHaveBeenCalled();
    const { observe, port } = fixture();
    observe("granted", "/teams?private=anything");
    observe("granted", "https://elsewhere.invalid");
    expect(port.enable).not.toHaveBeenCalled();
    expect(port.pageView).not.toHaveBeenCalled();
  });
});
