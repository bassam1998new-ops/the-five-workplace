import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { WorkPage } from "../../../components/site/product-pages/work/Page";

export const metadata = marketingMetadata(
  "Projects, calendar and timesheets | The Five Workplace",
  "Write a task the way you would say it and the person, day and project fall into place. Projects, calendar and hours on one page.",
);

export default function Page(): ReactElement {
  return <WorkPage />;
}
