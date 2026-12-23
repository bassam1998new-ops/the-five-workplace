import { languageOf } from "../lib/comment-extract.ts";
import { formatCommentFinding, scanComments } from "../lib/comments-rules.ts";
import { verdict, type Step } from "./context.ts";
import { filesToScan, readAll } from "./scan.ts";

export const comments: Step = async (context) => {
  const files = await filesToScan(context, (path) => languageOf(path) !== null);
  const problems = (await readAll(context.root, files)).flatMap(([path, text]) =>
    scanComments(path, text).map(formatCommentFinding),
  );
  return verdict(problems, files, "comments that do not say why");
};
