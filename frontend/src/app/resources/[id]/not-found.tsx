import Link from "next/link";
import { EquipmentArt } from "@/components/equipment-art";

export default function ResourceNotFound() {
  return (
    <div className="py-16 text-center">
      <EquipmentArt name="Cable tester" className="mx-auto w-56" />
      <h1 className="page-title mt-8">We could not find that equipment</h1>
      <p className="mt-3 text-lg text-muted">It may have been removed, or the link may be wrong.</p>
      <Link href="/resources" className="btn mt-8">
        See all equipment
      </Link>
    </div>
  );
}
