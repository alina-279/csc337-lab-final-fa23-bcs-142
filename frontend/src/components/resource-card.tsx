import Link from "next/link";
import type { Resource } from "@/lib/types";

export function Availability({ resource }: { resource: Resource }) {
  const { availableUnits: free, totalUnits: total } = resource;
  return (
    <p
      className={`inline-block rounded px-2 py-1 text-sm font-medium ${
        free > 0 ? "bg-brand-soft text-brand-dark" : "bg-danger-soft text-danger"
      }`}
    >
      {free > 0 ? `${free} of ${total} available now` : "None available now"}
    </p>
  );
}

export function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <article className="panel relative flex h-full flex-col p-5 hover:border-brand">
      <h2 className="text-lg font-semibold">
        <Link href={`/resources/${resource.id}`} className="after:absolute after:inset-0">
          {resource.name}
        </Link>
      </h2>
      <p className="mt-1 text-muted">{resource.description}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-5">
        <Availability resource={resource} />
        <p className="text-sm text-muted">{resource.location}</p>
      </div>
    </article>
  );
}
