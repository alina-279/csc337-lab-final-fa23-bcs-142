import "server-only";
import { cookies, headers } from "next/headers";
import type { NextAuthOptions } from "next-auth";
import { getToken } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import { apiFetch } from "./api";
import { CORRELATION_HEADER, resolveCorrelationId } from "./correlation";
import { logger } from "./logger";

export const authOptions: NextAuthOptions = {
  // Same lifetime as the API's access token, so both expire together.
  session: { strategy: "jwt", maxAge: 24 * 60 * 60 },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Campus account",
      credentials: { username: { type: "text" }, password: { type: "password" } },
      async authorize(credentials, req) {
        const correlationId = resolveCorrelationId(req.headers?.[CORRELATION_HEADER] ?? null);
        const log = logger.child({ correlationId });
        let res: Response;
        try {
          res = await apiFetch("/api/v1/auth/login", {
            method: "POST",
            body: JSON.stringify({
              username: credentials?.username,
              password: credentials?.password,
            }),
            cache: "no-store",
            correlationId,
          });
        } catch (err) {
          log.error({ err }, "login failed: API unreachable");
          throw new Error("ApiUnavailable");
        }
        if (res.status >= 500) {
          log.error({ status: res.status }, "login failed: API error");
          throw new Error("ApiUnavailable");
        }
        if (!res.ok) {
          log.warn({ status: res.status }, "login rejected");
          return null;
        }
        const { accessToken, user } = await res.json();
        log.info({ userId: user.id, role: user.role }, "login succeeded");
        return { id: user.id, name: user.name, role: user.role, accessToken };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    // The role goes into the session. The access token stays in the encrypted
    // httpOnly cookie and is only read on the server.
    session({ session, token }) {
      session.user.id = token.sub ?? "";
      session.user.role = token.role;
      return session;
    },
  },
};

/** The signed-in user's decoded token, for Server Components and Route Handlers. */
export async function getAuth() {
  const cookieStore = await cookies();
  return getToken({
    req: {
      headers: Object.fromEntries(await headers()),
      cookies: Object.fromEntries(cookieStore.getAll().map((c) => [c.name, c.value])),
    } as unknown as Parameters<typeof getToken>[0]["req"],
  });
}
