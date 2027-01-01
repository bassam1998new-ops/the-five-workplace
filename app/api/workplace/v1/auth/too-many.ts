import type { TooManyTries } from "../../../../../lib/wp/access";
import { WpError } from "../../../../../lib/wp/api";

export function tooManyTries({ waitMs }: TooManyTries): WpError {
  return new WpError("WP_TOO_MANY_TRIES", 429, undefined, Math.ceil(waitMs / 1000));
}
