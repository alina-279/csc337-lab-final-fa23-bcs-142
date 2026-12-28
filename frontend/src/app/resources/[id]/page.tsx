import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Availability } from "@/components/resource-card";
import { getResource, getResources } from "@/lib/api";

// ISR: served from cache and regenerated at most once a minute. A new booking
// also refreshes the page straight away through revalidatePath.
export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

const load = async ({ params }: Props) =>
  getResource((await params).id, { next: { revalidate: 60 } });

export async function generateStaticParams() {
  try {
    const { data } = await getResources({ limit: 100 });
    return data.map(({ id }) => ({ id }));
  } catch {
    return []; // API down during the build: pages are generated on first visit instead
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const resource = await load(props);
  return { title: resource?.name ?? "Equipment not found" };
}

export default async function ResourcePage(props: Props) {
  const resource = await load(props);
  if (!resource) notFound();

  const details = [
    ["Category", <span key="c" className="capitalize">{resource.category}</span>],
    ["Location", resource.location ?? "Ask lab staff"],
    ["Units in total", resource.totalUnits],
  ] as const;

  return (
    <>
      <Link href="/resources" className="link">
        All equipment
      </Link>
      <article className="panel mt-4 p-6 sm:p-10">
        <h1 className="text-3xl font-semibold tracking-tight">{resource.name}</h1>
        <p className="mt-2 max-w-prose text-lg text-muted">{resource.description}</p>
        <div className="mt-5">
          <Availability resource={resource} />
        </div>
        <dl className="mt-8 grid gap-6 border-t border-line pt-6 sm:grid-cols-3">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="mt-1 font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <Link href={`/dashboard?resource=${resource.id}`} className="btn mt-8">
          Book this equipment
        </Link>
      </article>
    </>
  );
}
