import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { AppsPage } from "../../../components/site/product-pages/apps/Page";

export const metadata = marketingMetadata(
  "Virtual office app for iPhone and Android | The Five Workplace",
  "Approve an agent’s work, join a call or walk to a room with one hand. The whole office on your phone.",
);

export default function Page(): ReactElement {
  return <AppsPage />;
}
