import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { AgentsPage } from "../../../components/site/product-pages/agents/Page";

export const metadata = marketingMetadata(
  "AI agents for your team: Claude, ChatGPT, Gemini | The Five Workplace",
  "Choose AI agents for your office and set what they can see and do. Each agent has a desk, a job and a limit.",
);

export default function Page(): ReactElement {
  return <AgentsPage />;
}
