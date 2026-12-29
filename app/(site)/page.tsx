import type { ReactElement } from "react";
import { marketingMetadata } from "../../components/site/product-pages/metadata";
import { IndexPage } from "../../components/site/product-pages/index/Page";

export const metadata = marketingMetadata(
  "The Five Workplace: virtual office for teams and AI agents",
  "A virtual office where your team and your AI agents work side by side. Rooms, calls, chat, projects and reports in one place. Start free.",
);

export default function Page(): ReactElement {
  return <IndexPage />;
}
