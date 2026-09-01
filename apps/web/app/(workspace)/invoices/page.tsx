import type { Metadata } from "next";
import { Suspense } from "react";
import { InvoicesView } from "@/components/invoices/InvoicesView";

export const metadata: Metadata = {
  title: "Invoices",
};

export default function InvoicesPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-[24px] bg-surface p-10 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
          <div className="mx-auto size-8 animate-spin rounded-full border-2 border-brand/20 border-t-brand" />
        </div>
      }
    >
      <InvoicesView />
    </Suspense>
  );
}
