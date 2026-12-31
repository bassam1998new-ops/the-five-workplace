/** Reads OSV-Scanner's JSON report and decides which findings stop the work. */

export interface OsvReport {
  readonly results?: readonly {
    readonly packages?: readonly {
      readonly package: { readonly name: string; readonly version: string; readonly ecosystem: string };
      readonly groups?: readonly { readonly ids: readonly string[]; readonly max_severity?: string }[];
    }[];
  }[];
}

/** CVSS calls 7.0 and up high or critical. */
const SERIOUS = 7;

interface Finding {
  /** The same warning about the same package, whatever its version. */
  readonly key: string;
  readonly line: string;
  readonly severity: number | null;
}

function findingsOf(report: OsvReport): Finding[] {
  const findings = (report.results ?? [])
    .flatMap(({ packages = [] }) => packages)
    .flatMap(({ package: { name, version, ecosystem }, groups = [] }) =>
      groups.map(({ ids, max_severity: rating = "" }) => {
        const id = ids[0] ?? "no id";
        const severity = Number.parseFloat(rating);
        return {
          key: `${ecosystem}:${name}:${id}`,
          line: `${ecosystem} ${name}@${version}: ${id}, severity ${rating === "" ? "unknown" : rating} (https://osv.dev/${id})`,
          severity: Number.isNaN(severity) || ids.some((each) => each.startsWith("MAL-")) ? null : severity,
        };
      }),
    );
  return [...new Map(findings.map((finding) => [finding.line, finding])).values()];
}

/**
 * A finding waits for a task only when it is rated under 7.0 and main has it already. A hacked
 * package (MAL-) often has no rating, so an unknown severity stops the work too.
 */
export function judgeFindings(
  report: OsvReport,
  onMain: OsvReport,
): { readonly problems: string[]; readonly notices: string[] } {
  const known = new Set(findingsOf(onMain).map(({ key }) => key));
  const findings = findingsOf(report);
  const canWait = ({ key, severity }: Finding): boolean =>
    severity !== null && severity < SERIOUS && known.has(key);
  return {
    problems: findings.filter((finding) => !canWait(finding)).map(({ line }) => line),
    notices: findings.filter(canWait).map(({ line }) => line),
  };
}
