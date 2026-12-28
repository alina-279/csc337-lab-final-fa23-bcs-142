import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="panel mx-auto max-w-md p-6 sm:p-8">
      <h1 className="text-2xl font-semibold tracking-tight">Log in</h1>
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
