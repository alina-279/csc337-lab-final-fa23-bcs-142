import Link from "next/link";

export default function ResourceNotFound() {
  return (
    <div className="py-16 text-center">
      <p className="font-mono text-muted">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">We could not find that equipment</h1>
      <p className="mt-3 text-muted">It may have been removed, or the link may be wrong.</p>
      <Link href="/resources" className="btn mt-8">
        See all equipment
      </Link>
    </div>
  );
}
