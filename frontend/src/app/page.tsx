import Link from "next/link";

// SSG: no request data and no fetches, so Next.js renders this once at build time.
export const dynamic = "force-static";

const steps = [
  ["Find it", "Search the catalogue and see how many units are free right now."],
  ["Book it", "Pick your start and return times. You are told straight away if there are not enough units left."],
  ["Collect it", "Staff confirm the booking, and its status updates on your bookings page."],
];

export default function HomePage() {
  return (
    <>
      <section className="rounded-lg bg-brand-dark px-6 py-14 text-white sm:px-12 sm:py-20">
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Borrow lab equipment for your next project
        </h1>
        <p className="mt-5 max-w-xl text-lg text-white/85">
          Multimeters, oscilloscopes, Arduino kits and more from the CUI labs. Check what is free and
          book it for the hours you need.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/resources" className="btn bg-white text-brand-dark hover:bg-brand-soft">
            Browse equipment
          </Link>
          <Link
            href="/dashboard"
            className="btn border border-white/50 bg-transparent hover:bg-white/10"
          >
            My bookings
          </Link>
        </div>
      </section>

      <ol className="mt-12 grid gap-8 sm:grid-cols-3">
        {steps.map(([title, text]) => (
          <li key={title} className="border-t-2 border-brand pt-4">
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-1 text-muted">{text}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
