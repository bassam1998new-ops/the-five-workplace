import type { ReactElement } from "react";
import { marketingRoute, WORKPLACE_ORIGIN } from "../../../lib/wp/shared/site-routes";

export function JsonLd({ data }: { readonly data: Readonly<Record<string, unknown>> }): ReactElement {
  return <script type="application/ld+json">{JSON.stringify(data).replaceAll("<", "\\u003c")}</script>;
}

export function WorkplaceStructuredData(): ReactElement {
  const { canonical, description } = marketingRoute("/");
  const organizationId = `${WORKPLACE_ORIGIN}/#organization`;
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "Organization", "@id": organizationId, name: "The Five", url: "https://thefive.space" },
          {
            "@type": "SoftwareApplication",
            "@id": `${WORKPLACE_ORIGIN}/#workplace`,
            name: "The Five Workplace",
            url: canonical,
            description,
            applicationCategory: "BusinessApplication",
            publisher: { "@id": organizationId },
          },
        ],
      }}
    />
  );
}
