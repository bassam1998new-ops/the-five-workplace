import type { Metadata } from "next";
import type { ReactElement } from "react";
import { ResetPage } from "./ResetPage";

// The address holds the person's token, so no other site may see it.
export const metadata: Metadata = { referrer: "no-referrer" };

export default async function Page({
  searchParams,
}: {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<ReactElement> {
  const token = (await searchParams)["token_hash"];
  return <ResetPage token={typeof token === "string" ? token : undefined} />;
}
