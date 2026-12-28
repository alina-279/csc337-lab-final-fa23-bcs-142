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
    <header className="border-b border-line bg-white">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 sm:px-6"
      >
        <Link href="/" className="mr-auto py-2 text-lg font-semibold">
          Campus Lab Equipment
        </Link>
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname.startsWith(href) ? "page" : undefined}
            className="border-b-2 border-transparent py-2 hover:text-brand aria-[current=page]:border-brand aria-[current=page]:font-medium"
          >
            {label}
          </Link>
        ))}
        {status === "authenticated" ? (
          <span className="flex items-center gap-3">
            <span className="hidden text-sm text-muted sm:inline">{session.user.name}</span>
            <button className="btn-quiet" onClick={() => signOut({ callbackUrl: "/" })}>
              Log out
            </button>
          </span>
        ) : (
          <Link href="/login" className="btn-quiet">
            Log in
          </Link>
        )}
      </nav>
    </header>
  );
}
