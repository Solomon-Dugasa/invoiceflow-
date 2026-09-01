import type { Metadata } from "next";
import { AcceptInviteForm } from "@/components/auth/AcceptInviteForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { GuestOnly } from "@/components/auth/AuthGuard";

export const metadata: Metadata = {
  title: "Accept invite",
};

type InvitePageProps = {
  params: Promise<{ token: string }>;
};

export default async function InvitePage({ params }: InvitePageProps) {
  const { token } = await params;

  return (
    <GuestOnly>
      <AuthShell>
        <AcceptInviteForm token={token} />
      </AuthShell>
    </GuestOnly>
  );
}
