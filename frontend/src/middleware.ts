import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";
import { CORRELATION_HEADER, resolveCorrelationId } from "@/lib/correlation";
import { logger } from "@/lib/logger";

const under = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(`${base}/`);

export async function middleware(req: NextRequest) {
  const correlationId = resolveCorrelationId(req.headers.get(CORRELATION_HEADER));
  const log = logger.child({ correlationId });
  const { pathname, search } = req.nextUrl;
  log.info({ method: req.method, path: pathname }, "request received");

  const finish = (res: NextResponse) => {
    res.headers.set(CORRELATION_HEADER, correlationId);
    return res;
  };

  const staffOnly = under(pathname, "/staff");
  if (staffOnly || under(pathname, "/dashboard")) {
    const token = await getToken({ req });
    if (!token) {
      log.info({ path: pathname }, "not logged in, redirecting to login");
      const login = new URL("/login", req.url);
      login.searchParams.set("callbackUrl", pathname + search);
      return finish(NextResponse.redirect(login));
    }
    if (staffOnly && token.role !== "staff") {
      log.warn({ path: pathname, role: token.role }, "staff role required, access denied");
      return finish(NextResponse.redirect(new URL("/forbidden", req.url)));
    }
  }

  // Pass the ID on, so Route Handlers and Server Components log the same one.
  const headers = new Headers(req.headers);
  headers.set(CORRELATION_HEADER, correlationId);
  return finish(NextResponse.next({ request: { headers } }));
}

export const config = {
  runtime: "nodejs", // pino needs Node.js, not the Edge runtime
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
