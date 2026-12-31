/** A person opening a page: not a script, not a link the browser fetches in advance. */
export function isVisit(method: string, headers: Headers): boolean {
  if (method !== "GET") return false;
  if (headers.get("sec-fetch-dest") !== "document" || headers.get("sec-fetch-mode") !== "navigate") {
    return false;
  }
  return !["purpose", "sec-purpose"].some((name) => headers.get(name)?.includes("prefetch"));
}
