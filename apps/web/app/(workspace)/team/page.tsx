import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Team",
};

export default function TeamPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Team"
        description="Invite teammates and manage workspace access."
      />
      <div className="rounded-[24px] bg-surface p-8 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
        <p className="text-sm text-muted">
          Team management is coming in a later step.
        </p>
      </div>
    </div>
  );
}
