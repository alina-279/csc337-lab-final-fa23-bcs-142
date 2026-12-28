import type { Metadata } from "next";
import { Suspense } from "react";
import { EquipmentArt } from "@/components/equipment-art";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="panel mx-auto grid max-w-4xl overflow-hidden md:grid-cols-2">
      <div className="grid place-items-center bg-sun p-8 max-md:hidden">
        <EquipmentArt name="Multimeter" plain className="w-full" />
      </div>
      <div className="p-6 sm:p-10">
      <h1 className="text-3xl font-bold tracking-tight">Log in</h1>
      <Suspense>
        <LoginForm />
      </Suspense>
      </div>
    </div>
  );
}
