import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { GuestOnly } from "@/components/auth/AuthGuard";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <GuestOnly>
      <AuthShell>
        <LoginForm />
      </AuthShell>
    </GuestOnly>
  );
}
