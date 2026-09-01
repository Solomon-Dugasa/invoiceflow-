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
  name?: string;
  email?: string;
  companyName?: string;
  password?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignupForm() {
  const router = useRouter();
  const { signup } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    companyName: "",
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

    if (!form.name.trim()) nextErrors.name = "Enter your full name.";
    if (!form.email.trim()) {
      nextErrors.email = "Enter your work email.";
    } else if (!EMAIL_PATTERN.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!form.companyName.trim()) {
      nextErrors.companyName = "Enter your company name.";
    }
    if (!form.password) {
      nextErrors.password = "Create a password.";
    } else if (form.password.length < 8) {
      nextErrors.password = "Use at least 8 characters.";
    }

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
      await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        companyName: form.companyName.trim(),
      });
      router.replace("/dashboard");
    } catch (error) {
      setFormError(getAuthErrorMessage(error, "signup"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <h2 className="text-3xl font-semibold tracking-tight text-ink">
        Create your workspace
      </h2>
      <p className="mt-2 text-[15px] leading-6 text-muted">
        Start a new InvoiceFlow account for your company. You will be the owner.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4" noValidate>
        {formError ? (
          <Alert title="Couldn't create your workspace">{formError}</Alert>
        ) : null}

        <Input
          name="name"
          label="Full name"
          autoComplete="name"
          placeholder="Sara Ahmed"
          value={form.name}
          onChange={(event) => update("name", event.target.value)}
          error={fieldErrors.name}
        />
        <Input
          name="email"
          type="email"
          label="Work email"
          autoComplete="email"
          placeholder="sara@company.com"
          value={form.email}
          onChange={(event) => update("email", event.target.value)}
          error={fieldErrors.email}
        />
        <Input
          name="companyName"
          label="Company name"
          autoComplete="organization"
          placeholder="Hakim & Sons Accounting"
          value={form.companyName}
          onChange={(event) => update("companyName", event.target.value)}
          error={fieldErrors.companyName}
        />
        <PasswordInput
          name="password"
          label="Password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={form.password}
          onChange={(event) => update("password", event.target.value)}
          error={fieldErrors.password}
        />

        <Button type="submit" loading={isSubmitting} className="mt-2">
          {isSubmitting ? "Creating workspace..." : "Create workspace"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand hover:text-brand-hover">
          Sign in
        </Link>
      </p>
    </div>
  );
}
