"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-16 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">This page could not be loaded</h1>
      <p className="mt-3 text-muted">The booking service may be down. Please try again in a moment.</p>
      <button className="btn mt-8" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
