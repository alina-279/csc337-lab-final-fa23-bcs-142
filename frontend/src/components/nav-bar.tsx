"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// A Client Component on purpose: reading the session on the server here would
// make every page dynamic, including the static ones.
export function NavBar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const role = session?.user.role;

  const links = [
    { href: "/resources", label: "Equipment" },
    ...(role === "staff"
      ? [{ href: "/staff", label: "All bookings" }]
      : [{ href: "/dashboard", label: "My bookings" }]),
  ];

  return (
    <header className="bg-ink text-white">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-3 sm:px-6"
      >
        <Link href="/" className="mr-auto py-2 text-lg max-sm:w-full font-bold tracking-tight">
          Campus Lab Equipment
        </Link>
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname.startsWith(href) ? "page" : undefined}
            className="border-b-2 border-transparent py-2 hover:border-white/50 aria-[current=page]:border-sun"
          >
            {label}
          </Link>
        ))}
        {status === "authenticated" ? (
          <span className="flex items-center gap-3 max-sm:ml-auto">
            <span className="hidden text-sm text-white/75 sm:inline">{session.user.name}</span>
            <button className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-white/40 px-4 font-semibold hover:border-white" onClick={() => signOut({ callbackUrl: "/" })}>
              Log out
            </button>
          </span>
        ) : (
          <Link href="/login" className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-white/40 px-4 font-semibold hover:border-white max-sm:ml-auto">
            Log in
          </Link>
        )}
      </nav>
    </header>
  );
}
