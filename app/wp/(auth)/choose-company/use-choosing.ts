import { useCallback, useEffect, useState } from "react";
import type { ChooseCompanyState, Company, Person } from "../../../../components/wp/access/ChooseCompany";
import type { NoAccessReason } from "../../../../components/wp/access/NoAccess";
import type { WantedCompany } from "../../../../components/wp/access/NewCompany";
import {
  createCompany,
  loadPerson,
  openCompany,
  signOut,
  turnOnWorkplace,
  type Done,
} from "./company-requests";

const OFFICE = "/wp";
const SIGN_IN = "/signin";

type PageState = ChooseCompanyState | { readonly kind: "no-access"; readonly reason: NoAccessReason };

function stateFor(person: Person): PageState {
  return person.companies.length === 0
    ? { kind: "no-access", reason: { why: "no-company" } }
    : { kind: "choose", person };
}

function closedState(company: Company): PageState {
  const { name, ownerName, workplaceOn } = company;
  return workplaceOn
    ? { kind: "no-access", reason: { why: "never", company: name, ownerName } }
    : { kind: "off", company };
}

// A whole new page, because what the last person or company saw must not stay in memory.
export function goTo(address: string): void {
  window.location.assign(address);
}

export async function leave(): Promise<void> {
  await signOut();
  goTo(SIGN_IN);
}

/** Into the office when it worked, and to the sign-in page when the session has ended. */
async function goInAfter(request: Promise<Done>, onFailed: () => void): Promise<void> {
  const answer = await request;
  if (answer === "done") goTo(OFFICE);
  else if (answer === "signed-out") goTo(SIGN_IN);
  else onFailed();
}

interface Choosing {
  readonly state: PageState;
  readonly load: () => Promise<void>;
  readonly open: (company: Company) => Promise<void>;
  readonly turnOn: (company: Company) => void;
  readonly create: (wanted: WantedCompany) => void;
}

/** What the page shows, and what the person can do there. */
export function useChoosing(): Choosing {
  const [state, setState] = useState<PageState>({ kind: "loading" });

  const show = useCallback((person: Person | "signed-out" | "failed"): void => {
    if (person === "signed-out") goTo(SIGN_IN);
    else setState(person === "failed" ? { kind: "failed" } : stateFor(person));
  }, []);

  const load = async (): Promise<void> => {
    setState({ kind: "loading" });
    show(await loadPerson());
  };

  const open = async (company: Company): Promise<void> => {
    if (company.role === null) {
      setState(closedState(company));
      return;
    }
    setState({ kind: "opening", company });
    const answer = await openCompany(company);
    if (answer === "done") goTo(OFFICE);
    else if (answer === "signed-out") goTo(SIGN_IN);
    // Access ended since the list was read.
    else if (answer === "refused")
      setState({ kind: "no-access", reason: { why: "ended", company: company.name } });
    else setState({ kind: "failed" });
  };

  const turnOn = (company: Company): void => {
    if (state.kind !== "choose") return;
    const { person } = state;
    setState({ kind: "choose", person, turningOn: company.id });
    void goInAfter(turnOnWorkplace(company), () => {
      setState({ kind: "choose", person, turnOnFailed: true });
    });
  };

  const create = (wanted: WantedCompany): void => {
    if (state.kind !== "choose") return;
    const { person } = state;
    setState({ kind: "choose", person, creating: "busy" });
    void goInAfter(createCompany(wanted), () => {
      setState({ kind: "choose", person, creating: "failed" });
    });
  };

  useEffect(() => {
    let here = true;
    void loadPerson().then((person) => {
      if (here) show(person);
    });
    return () => {
      here = false;
    };
  }, [show]);

  return { state, load, open, turnOn, create };
}
