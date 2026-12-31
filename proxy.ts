import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { countVisit } from "./lib/wp/observability/infra/visits";

export function proxy(request: NextRequest, event: NextFetchEvent): NextResponse {
  event.waitUntil(countVisit(request.method, request.nextUrl.pathname, request.headers));
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api/|wp/|_next/|site/|favicon.ico|robots.txt|sitemap.xml|llms.txt).*)"],
};
