import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { SignInPage } from "../../../components/site/product-pages/additional/SignInPage";

export const metadata = marketingMetadata(
  "Sign in | The Five Workplace",
  "Sign in to your office with your Five account and personal or work email.",
);

export default function Page(): ReactElement {
  return <SignInPage />;
}
