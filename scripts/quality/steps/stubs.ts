import { formatFinding, isScannedFile, scanText } from "../lib/stubs-rules.ts";
import { verdict, type Step } from "./context.ts";
import { filesToScan, readAll } from "./scan.ts";

export const stubs: Step = async (context) => {
  const files = await filesToScan(context, isScannedFile);
  const problems = (await readAll(context.root, files)).flatMap(([path, text]) =>
    scanText(path, text).map(formatFinding),
  );
  return verdict(problems, files, "unfinished-work markers");
};
