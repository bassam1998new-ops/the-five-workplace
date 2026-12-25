export function isDevelopmentOrTest(): boolean {
  return process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test";
}

class MissingVersionError extends Error {
  override readonly name = "MissingVersionError";
}

/** The commit the running image was built from (WP-125 sets `WP_GIT_SHA` in the image). */
export function serverVersion(): string {
  const sha = process.env["WP_GIT_SHA"];
  if (sha !== undefined && sha !== "") return sha;
  if (isDevelopmentOrTest()) return "development";
  throw new MissingVersionError("WP_GIT_SHA is not set");
}
