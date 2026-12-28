import Link from "next/link";
import type { Resource } from "@/lib/types";
import { EquipmentArt } from "./equipment-art";

/** Free units in words, plus one mark per unit so the share is visible at a glance. */
export function Availability({ resource }: { resource: Resource }) {
  const { availableUnits: free, totalUnits: total } = resource;
  return (
    <div>
      <p className={`font-semibold ${free > 0 ? "text-free" : "text-danger"}`}>
        {free > 0 ? `${free} of ${total} available now` : "None available now"}
      </p>
      {total <= 30 && (
        <div aria-hidden="true" className="mt-2 flex flex-wrap gap-1">
          {Array.from({ length: total }, (_, i) => (
            <span
              key={i}
              className={`h-3 w-1.5 rounded-full ${i < free ? "bg-free" : "bg-[#c5cdd6]"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <article className="panel group relative flex h-full flex-col p-3 transition-colors hover:border-ink">
      <EquipmentArt name={resource.name} className="w-full" />
      <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
        <h2 className="text-xl font-bold tracking-tight">
          <Link
            href={`/resources/${resource.id}`}
            className="decoration-sun-dark decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0"
          >
            {resource.name}
          </Link>
        </h2>
        <p className="mt-1 text-muted">{resource.description}</p>
        <p className="mt-1 mb-5 text-muted">{resource.location}</p>
        <div className="mt-auto">
          <Availability resource={resource} />
        </div>
      </div>
    </article>
  );
}
