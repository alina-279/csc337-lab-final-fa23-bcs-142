import type { BookingStatus } from "@/lib/types";

const styles: Record<BookingStatus, string> = {
  pending: "bg-warn-soft text-warn",
  confirmed: "bg-free-soft text-free",
  completed: "bg-page text-muted",
  cancelled: "bg-danger-soft text-danger",
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={`rounded-md px-2.5 py-1 text-sm font-semibold capitalize ${styles[status]}`}>
      {status}
    </span>
  );
}
