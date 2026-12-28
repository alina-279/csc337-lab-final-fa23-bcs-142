import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="font-mono text-muted">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">This page does not exist</h1>
      <Link href="/" className="btn mt-8">
        Go to the home page
      </Link>
    </div>
  );
}
