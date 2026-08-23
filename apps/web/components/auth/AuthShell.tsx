import type { ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";

const highlights = [
  {
    title: "Own your workspace",
    text: "Create a company account and keep every client and invoice in one place.",
  },
  {
    title: "Send invoices in minutes",
    text: "Draft, send, and track payments without jumping between tools.",
  },
  {
    title: "Invite your team later",
    text: "Owners can add accountants and viewers when the workspace is ready.",
  },
];

type AuthShellProps = {
  children: ReactNode;
};

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-8 sm:px-6">
      <div className="grid min-h-[720px] w-full max-w-[1120px] overflow-hidden rounded-[32px] bg-surface shadow-[0_24px_80px_rgba(15,23,42,0.08)] lg:grid-cols-[1.05fr_1fr]">
        <aside className="relative hidden overflow-hidden bg-brand px-10 py-10 text-white lg:flex lg:flex-col">
          <div className="absolute -top-24 -right-16 size-64 rounded-full bg-white/10" />
          <div className="absolute bottom-16 -left-20 size-52 rounded-full bg-black/10" />

          <Logo inverted />

          <div className="relative mt-16 max-w-md">
            <p className="text-sm font-medium text-white/70">
              Built for small teams
            </p>
            <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight">
              Invoicing that stays out of your way
            </h1>
            <p className="mt-4 text-base leading-7 text-white/80">
              InvoiceFlow gives each company its own workspace — so you can
              create invoices, follow payments, and keep client records clean.
            </p>
          </div>

          <ul className="relative mt-10 space-y-4">
            {highlights.map((item) => (
              <li
                key={item.title}
                className="rounded-2xl bg-white/10 px-4 py-4 backdrop-blur-sm"
              >
                <p className="font-medium">{item.title}</p>
                <p className="mt-1 text-sm leading-6 text-white/75">{item.text}</p>
              </li>
            ))}
          </ul>

          <div className="relative mt-auto rounded-[24px] bg-white p-5 text-ink">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted">Invoice preview</p>
              <span className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
                Ready to send
              </span>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <div>
                <p className="text-sm text-muted">Acme Studio</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight">
                  $2,480.00
                </p>
              </div>
              <p className="text-sm text-muted">INV-1042</p>
            </div>
          </div>
        </aside>

        <section className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-14">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <div className="mx-auto w-full max-w-[400px]">{children}</div>
        </section>
      </div>
    </div>
  );
}
