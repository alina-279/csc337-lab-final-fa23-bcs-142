import Link from "next/link";
import { EquipmentArt } from "@/components/equipment-art";
import { StatusBadge } from "@/components/status-badge";

// SSG: no request data and no fetches, so Next.js renders this once at build time.
export const dynamic = "force-static";

const shortcuts = [
  { name: "Multimeter", q: "multimeter" },
  { name: "Arduino Uno", q: "arduino" },
  { name: "Raspberry Pi", q: "raspberry" },
  { name: "Soldering station", q: "soldering" },
  { name: "Breadboard", q: "breadboard" },
  { name: "Safety goggles", q: "goggles" },
];

const steps = [
  { status: "pending", text: "You choose the units and times. If there are not enough left, you are told straight away." },
  { status: "confirmed", text: "Lab staff approve the booking. Collect the equipment at your start time." },
  { status: "completed", text: "You bring it back, and the units are free for the next student." },
] as const;

export default function HomePage() {
  return (
    <>
      <section className="grid items-center gap-8 overflow-hidden rounded-3xl bg-sun p-6 sm:p-12 lg:grid-cols-[1fr_1.05fr] lg:py-16">
        <div>
          <h1 className="text-5xl leading-[1.02] font-extrabold tracking-tight sm:text-6xl">
            Borrow lab equipment by the hour
          </h1>
          <p className="mt-5 max-w-md text-lg">
            See what is free in the CUI labs and book it for your next project.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/resources" className="btn-dark">
              Browse equipment
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-12 items-center rounded-lg border-2 border-ink px-5 font-semibold hover:bg-ink hover:text-white"
            >
              See my bookings
            </Link>
          </div>
        </div>
        <EquipmentArt name="Oscilloscope" plain className="w-full lg:-mr-6 lg:scale-110" />
      </section>

      <section className="mt-16">
        <h2 className="text-3xl font-bold tracking-tight">What do you need?</h2>
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
          {shortcuts.map(({ name, q }) => (
            <li key={q}>
              <Link href={`/resources?q=${q}`} className="group block font-semibold">
                <EquipmentArt name={name} className="w-full" />
                <span className="mt-3 block decoration-sun-dark decoration-2 underline-offset-4 group-hover:underline">
                  {name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-20 grid gap-8 lg:grid-cols-[1fr_2fr]">
        <h2 className="text-3xl font-bold tracking-tight">What happens to your booking</h2>
        <ol className="panel divide-y divide-line px-6">
          {steps.map(({ status, text }) => (
            <li key={status} className="grid gap-2 py-5 sm:grid-cols-[8rem_1fr] sm:items-baseline">
              <span>
                <StatusBadge status={status} />
              </span>
              <p className="text-lg">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
