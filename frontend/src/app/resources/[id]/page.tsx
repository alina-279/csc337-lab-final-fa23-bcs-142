import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EquipmentArt } from "@/components/equipment-art";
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
      <article className="mt-6 grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <EquipmentArt name={resource.name} className="w-full" />
        <div>
          <h1 className="page-title">{resource.name}</h1>
          <p className="mt-3 text-lg text-muted">{resource.description}</p>
          <div className="mt-6 text-lg">
            <Availability resource={resource} />
          </div>
          <dl className="mt-8 divide-y divide-line border-y border-line">
            {details.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-3">
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <Link href={`/dashboard?resource=${resource.id}`} className="btn mt-8 max-sm:w-full">
            Book this equipment
          </Link>
        </div>
      </article>
    </>
  );
}
