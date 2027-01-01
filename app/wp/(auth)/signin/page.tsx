import type { ReactElement } from "react";
import { SignInPage } from "./SignInPage";

export default async function Page({
  searchParams,
}: {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<ReactElement> {
  return <SignInPage passwordIsNew={(await searchParams)["password"] === "new"} />;
}
