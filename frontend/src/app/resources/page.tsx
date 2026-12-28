import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ResourceCard } from "@/components/resource-card";
import { getResources } from "@/lib/api";
import { CORRELATION_HEADER } from "@/lib/correlation";
import { logger } from "@/lib/logger";

export const metadata: Metadata = { title: "Equipment" };

// SSR: rendered per request and never cached, so search results and availability are live.
export const dynamic = "force-dynamic";

const PAGE_SIZE = 6;

type Props = { searchParams: Promise<{ q?: string | string[]; page?: string | string[] }> };

const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function ResourcesPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = first(params.q).trim();
  const page = Math.max(1, Math.trunc(Number(first(params.page))) || 1);

  const correlationId = (await headers()).get(CORRELATION_HEADER) ?? undefined;
  const { data, meta } = await getResources(
    { q, page, limit: PAGE_SIZE },
    { cache: "no-store", correlationId },
  );
  logger.info({ correlationId, q, page, total: meta.total }, "equipment list rendered");

  const pageHref = (n: number) =>
    `/resources?${new URLSearchParams({ ...(q ? { q } : {}), page: String(n) })}`;

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Equipment</h1>

      <form action="/resources" role="search" className="mt-6 flex max-w-xl gap-2">
        <label htmlFor="q" className="sr-only">
          Search equipment by name
        </label>
        <input
          key={q}
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search by name"
          className="field"
        />
        <button className="btn">Search</button>
      </form>

      <p className="mt-6 text-muted">
        {meta.total} {meta.total === 1 ? "item" : "items"}
        {q && (
          <>
            {" "}
            matching “{q}”.{" "}
            <Link href="/resources" className="link">
              Clear search
            </Link>
          </>
        )}
      </p>

      {data.length > 0 ? (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((resource) => (
            <li key={resource.id}>
              <ResourceCard resource={resource} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="panel mt-4 p-8 text-center">
          {meta.total === 0 ? "No equipment matches that name." : "There is nothing on this page."}
        </p>
      )}

      {meta.totalPages > 1 && (
        <nav aria-label="Pages" className="mt-8 flex items-center justify-between gap-4">
          {page > 1 ? (
            <Link href={pageHref(Math.min(page - 1, meta.totalPages))} className="btn-quiet">
              Previous
            </Link>
          ) : (
            <span />
          )}
          <span>
            Page {page} of {meta.totalPages}
          </span>
          {page < meta.totalPages ? (
            <Link href={pageHref(page + 1)} className="btn-quiet">
              Next
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
