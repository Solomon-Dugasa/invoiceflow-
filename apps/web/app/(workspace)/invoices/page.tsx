import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Invoices",
};

export default function InvoicesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        description="Create, send, and track invoices for your clients."
      />
      <div className="rounded-[24px] bg-surface p-8 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
        <p className="text-sm text-muted">
          Invoice management is coming in the next step.
        </p>
      </div>
    </div>
  );
}
