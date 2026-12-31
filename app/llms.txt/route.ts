import { marketingLlmsText } from "../../lib/wp/shared/site-routes";

export function GET(): Response {
  return new Response(marketingLlmsText(), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" },
  });
}
