"use client";

import { useState, type ReactElement } from "react";
import { FORGOT, SIGN_IN } from "../../../../components/wp/access/addresses";
import { LinkOld, NewPassword } from "../../../../components/wp/access/ResetPassword";
import { answerOf, client, goTo } from "../requests";

type ResetState = "ready" | "busy" | "failed" | "old";

export function ResetPage({ token }: { readonly token: string | undefined }): ReactElement {
  const [state, setState] = useState<ResetState>(token === undefined ? "old" : "ready");

  const save = async (password: string): Promise<void> => {
    if (token === undefined) return;
    setState("busy");
    const answer = await answerOf(client().POST("/auth/new-password", { body: { token, password } }));
    if (answer?.response.ok) goTo(`${SIGN_IN}?password=new`);
    else setState(answer?.response.status === 410 ? "old" : "failed");
  };

  if (state === "old") {
    return (
      <LinkOld
        onSendNew={() => {
          goTo(FORGOT);
        }}
        onBack={() => {
          goTo(SIGN_IN);
        }}
      />
    );
  }
  return (
    <NewPassword
      hasFailed={state === "failed"}
      isBusy={state === "busy"}
      onSave={(password) => void save(password)}
    />
  );
}
