"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useAuth } from "@/context/AuthContext";
import { getAuthErrorMessage } from "@/lib/auth-errors";

type FieldErrors = {
  email?: string;
  password?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validate() {
    const nextErrors: FieldErrors = {};

    if (!form.email.trim()) {
      nextErrors.email = "Enter your email.";
    } else if (!EMAIL_PATTERN.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!form.password) nextErrors.password = "Enter your password.";

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    if (!validate()) {
      setFormError("Please check the highlighted fields and try again.");
      return;
    }

    setIsSubmitting(true);

    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      });
      router.replace("/dashboard");
    } catch (error) {
      setFormError(getAuthErrorMessage(error, "login"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <h2 className="text-3xl font-semibold tracking-tight text-ink">
        Welcome back
      </h2>
      <p className="mt-2 text-[15px] leading-6 text-muted">
        Sign in to your workspace to manage clients, invoices, and payments.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4" noValidate>
        {formError ? (
          <Alert title="Couldn't sign you in">{formError}</Alert>
        ) : null}

        <Input
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          placeholder="sara@company.com"
          value={form.email}
          onChange={(event) => update("email", event.target.value)}
          error={fieldErrors.email}
        />
        <PasswordInput
          name="password"
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={form.password}
          onChange={(event) => update("password", event.target.value)}
          error={fieldErrors.password}
        />

        <Button type="submit" loading={isSubmitting} className="mt-2">
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        New to InvoiceFlow?{" "}
        <Link href="/signup" className="font-semibold text-brand hover:text-brand-hover">
          Create a workspace
        </Link>
      </p>
    </div>
  );
}
