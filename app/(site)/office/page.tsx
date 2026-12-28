import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { OfficePage } from "../../../components/site/product-pages/office/Page";

export const metadata = marketingMetadata(
  "Virtual office with rooms and calls | The Five Workplace",
  "See who is free, walk to their desk and talk. Rooms, calls and screen sharing in one virtual office, with no meeting links to send.",
);

export default function Page(): ReactElement {
  return <OfficePage />;
}
