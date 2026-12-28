import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { AgentsPage } from "../../../components/site/product-pages/agents/Page";

export const metadata = marketingMetadata(
  "AI agents for your team: Claude, ChatGPT, Gemini | The Five Workplace",
  "Bring Claude, ChatGPT, Gemini or your own AI agent into the office. Each one gets a desk, a job and a limit you set.",
);

export default function Page(): ReactElement {
  return <AgentsPage />;
}
