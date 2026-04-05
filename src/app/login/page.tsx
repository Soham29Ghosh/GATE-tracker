import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth/auth-form";
import { getCurrentUser } from "@/lib/auth";

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="space-y-6">
        <AuthForm mode="login" />
        <p className="text-center text-sm text-foreground/70">
          New here?{" "}
          <Link className="font-semibold text-accent" href="/signup">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}

