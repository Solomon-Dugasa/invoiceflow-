import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { GuestOnly } from "@/components/auth/AuthGuard";
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Create your workspace",
};

export default function SignupPage() {
  return (
    <GuestOnly>
      <AuthShell>
        <SignupForm />
      </AuthShell>
    </GuestOnly>
  );
}
