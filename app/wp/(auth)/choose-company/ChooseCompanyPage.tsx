"use client";

import type { ReactElement } from "react";
import { START } from "../../../../components/wp/access/addresses";
import { ChooseCompany } from "../../../../components/wp/access/ChooseCompany";
import { NoAccess } from "../../../../components/wp/access/NoAccess";
import { goTo } from "../requests";
import { leave, useChoosing } from "./use-choosing";

export function ChooseCompanyPage(): ReactElement {
  const { state, load, open, turnOn, create } = useChoosing();
  if (state.kind === "no-access") {
    return (
      <NoAccess
        reason={state.reason}
        onChoose={() => void load()}
        onCreate={() => {
          goTo(START);
        }}
        onSignOut={() => void leave()}
      />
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
