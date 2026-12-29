import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { SignInPage } from "../../../components/site/product-pages/additional/SignInPage";

export const metadata = marketingMetadata("/signin");

export default function Page(): ReactElement {
  return <SignInPage />;
}
