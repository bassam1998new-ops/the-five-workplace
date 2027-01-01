"use client";

import { useCallback, useEffect, useState, type ReactElement } from "react";
import {
  ChooseCompany,
  type ChooseCompanyState,
  type Company,
  type Person,
} from "../../../../components/wp/access/ChooseCompany";
import { loadPerson, openCompany, signOut, turnOnWorkplace } from "./company-requests";

const OFFICE = "/wp";
const SIGN_IN = "/signin";

// A whole new page, because what the last person or company saw must not stay in memory.
function goTo(address: string): void {
  window.location.assign(address);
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

  const turnOn = async (person: Person, company: Company): Promise<void> => {
    setState({ kind: "choose", person, turningOn: company.id });
    const answer = await turnOnWorkplace(company);
    if (answer === "done") goTo(OFFICE);
    else if (answer === "signed-out") goTo(SIGN_IN);
    else setState({ kind: "choose", person, turnOnFailed: true });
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
        if (state.kind === "choose") void turnOn(state.person, company);
      }}
      onRetry={() => void load()}
      onSignOut={() => {
        void signOut().then(() => {
          goTo(SIGN_IN);
        });
      }}
    />
  );
}
