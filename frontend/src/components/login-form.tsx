"use client";

import { getSession, signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

/** Only follow callback URLs that stay on this site. */
function safeCallback(value: string | null) {
  if (!value) return null;
  const url = new URL(value, window.location.origin);
  return url.origin === window.location.origin ? url.pathname + url.search : null;
}

export function LoginForm() {
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    const result = await signIn("credentials", {
      username: form.get("username"),
      password: form.get("password"),
      redirect: false,
    }).catch(() => undefined);

    if (!result?.ok) {
      setError(
        result?.error === "CredentialsSignin"
          ? "Wrong username or password."
          : "The booking service is not responding. Please try again.",
      );
      setBusy(false);
      return;
    }
    const session = await getSession();
    const home = session?.user.role === "staff" ? "/staff" : "/dashboard";
    // A full page load, so nothing prefetched while logged out is reused.
    window.location.assign(safeCallback(searchParams.get("callbackUrl")) ?? home);
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 grid gap-5">
      <div>
        <label htmlFor="username" className="mb-1.5 block font-semibold">
          Username
        </label>
        <input
          id="username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          required
          className="field"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block font-semibold">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="field"
        />
      </div>
      {error && (
        <p role="alert" className="rounded-lg bg-danger-soft p-3 text-danger">
          {error}
        </p>
      )}
      <button className="btn" disabled={busy}>
        {busy ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
