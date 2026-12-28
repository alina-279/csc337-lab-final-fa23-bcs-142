import Link from "next/link";
import { EquipmentArt } from "@/components/equipment-art";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <EquipmentArt name="Cable tester" className="mx-auto w-56" />
      <h1 className="page-title mt-8">This page does not exist</h1>
      <Link href="/" className="btn mt-8">
        Go to the home page
      </Link>
    </div>
  );
}
