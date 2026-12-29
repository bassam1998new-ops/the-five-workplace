import type { ReactElement } from "react";
import { ProductPicture } from "../ProductPicture";
import { Rise } from "../../rise";
import { SiteDrawing } from "./SiteDrawing";

const JOBS = [
  {
    file: "hero-atlas.webp",
    title: "Atlas compared three competitor prices",
    details: "Research, 12 sources, one page",
    status: "Waits for your yes",
  },
  {
    file: "hero-nova.webp",
    title: "Nova wrote the careers page",
    details: "Marketing, in English and Arabic",
    status: "Waits for your yes",
  },
  {
    file: "hero-forge.webp",
    title: "Forge built the new phone menu",
    details: "Code, 3 files",
    status: "Ready for review",
  },
  {
    file: "hero-sage.webp",
    title: "Sage drafted replies to the open support questions",
    details: "Support, 9 replies",
    status: "Ready to send",
  },
] as const;

export function NightJobs(): ReactElement {
  return (
    <Rise as="ul" className="jobs">
      {JOBS.map(({ file, title, details, status }) => (
        <li className="job" key={file}>
          <ProductPicture file={file} width={520} height={520} alt="" sizes="84px" />
          <div>
            <b>{title}</b>
            <p>{details}</p>
          </div>
          <span>
            <SiteDrawing name="jobStatus" />
            {status}
          </span>
        </li>
      ))}
    </Rise>
  );
}
