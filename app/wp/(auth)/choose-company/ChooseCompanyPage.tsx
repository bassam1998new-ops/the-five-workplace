"use client";

import { useState, type ReactElement } from "react";
import { ChooseCompany } from "../../../../components/wp/access/ChooseCompany";
import { NewCompany } from "../../../../components/wp/access/NewCompany";
import { NoAccess } from "../../../../components/wp/access/NoAccess";
import { leave, useChoosing } from "./use-choosing";

export function ChooseCompanyPage(): ReactElement {
  const { state, load, open, turnOn, create } = useChoosing();
  const [asksForNew, setAsksForNew] = useState(false);
  if (state.kind === "no-access") {
    return (
      <>
        <NoAccess
          reason={state.reason}
          onChoose={() => void load()}
          onCreate={() => {
            setAsksForNew(true);
          }}
          onSignOut={() => void leave()}
        />
        <NewCompany
          open={asksForNew}
          companies={[]}
          creating={state.creating}
          onCreate={create}
          onClose={() => {
            setAsksForNew(false);
          }}
        />
      </>
    );
  }
  return (
    <ChooseCompany
      state={state}
      onOpen={(company) => void open(company)}
      onTurnOn={turnOn}
      onCreate={create}
      onRetry={() => void load()}
      onSignOut={() => void leave()}
    />
  );
}
