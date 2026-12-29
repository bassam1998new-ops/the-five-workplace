import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { OfficePage } from "../../../components/site/product-pages/office/Page";

export const metadata = marketingMetadata(
  "Virtual office with rooms and calls | The Five Workplace",
  "See who is free, walk to their desk and talk. Rooms, calls, screen sharing and meeting links in one virtual office.",
);

export default function Page(): ReactElement {
  return <OfficePage />;
}
