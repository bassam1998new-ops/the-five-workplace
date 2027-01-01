"use client";

import { useCallback, useEffect, useState, type ReactElement } from "react";
import {
  ChooseCompany,
  type ChooseCompanyState,
  type Company,
  type Person,
} from "../../../../components/wp/access/ChooseCompany";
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

// A whole new page, because what the last person or company saw must not stay in memory.
function goTo(address: string): void {
  window.location.assign(address);
}

async function leave(): Promise<void> {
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

export function ChooseCompanyPage(): ReactElement {
  const [state, setState] = useState<ChooseCompanyState>({ kind: "loading" });

  const show = useCallback((person: Person | "signed-out" | "failed"): void => {
    if (person === "signed-out") goTo(SIGN_IN);
    else setState(person === "failed" ? { kind: "failed" } : { kind: "choose", person });
  }, []);

  const load = async (): Promise<void> => {
    setState({ kind: "loading" });
    show(await loadPerson());
  };

  const open = async (company: Company): Promise<void> => {
    if (company.role === null) {
      setState({ kind: "closed", company });
      return;
    }
    setState({ kind: "opening", company });
    const answer = await openCompany(company);
    if (answer === "done") goTo(OFFICE);
    else if (answer === "signed-out") goTo(SIGN_IN);
    // Access ended since the list was read.
    else if (answer === "refused") setState({ kind: "closed", company });
    else setState({ kind: "failed" });
  };

  const turnOn = (person: Person, company: Company): void => {
    setState({ kind: "choose", person, turningOn: company.id });
    void goInAfter(turnOnWorkplace(company), () => {
      setState({ kind: "choose", person, turnOnFailed: true });
    });
  };

  const create = (person: Person, wanted: WantedCompany): void => {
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

  return (
    <ChooseCompany
      state={state}
      onOpen={(company) => void open(company)}
      onTurnOn={(company) => {
        if (state.kind === "choose") turnOn(state.person, company);
      }}
      onCreate={(wanted) => {
        if (state.kind === "choose") create(state.person, wanted);
      }}
      onRetry={() => void load()}
      onSignOut={() => void leave()}
    />
  );
}
