"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useAuth } from "@/context/AuthContext";
import { roleLabel } from "@/lib/permissions";
import { getTeamErrorMessage } from "@/lib/team-errors";
import { acceptInvite, fetchInvitePreview } from "@/lib/team";
import type { InvitePreview } from "@/lib/types";
import { formatDate } from "@/lib/format";

type AcceptInviteFormProps = {
  token: string;
};

export function AcceptInviteForm({ token }: AcceptInviteFormProps) {
  const router = useRouter();
  const { login } = useAuth();
  const [preview, setPreview] = useState<InvitePreview | null>(null);
  const [previewError, setPreviewError] = useState("");
  const [isLoadingPreview, setIsLoadingPreview] = useState(true);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchInvitePreview(token)
      .then((data) => setPreview(data.invite))
      .catch((error) => setPreviewError(getTeamErrorMessage(error)))
      .finally(() => setIsLoadingPreview(false));
  }, [token]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    if (!name.trim()) {
      setFormError("Please enter your full name.");
      return;
    }

    if (!password || password.length < 8) {
      setFormError("Use a password with at least 8 characters.");
      return;
    }

    if (!preview) return;

    setIsSubmitting(true);

    try {
      await acceptInvite({
        token,
        name: name.trim(),
        password,
      });

      await login({
        email: preview.email,
        password,
      });

      router.replace("/dashboard");
    } catch (error) {
      setFormError(getTeamErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoadingPreview) {
    return (
      <div className="flex justify-center py-10">
        <div className="size-10 animate-spin rounded-full border-2 border-brand/20 border-t-brand" />
      </div>
    );
  }

  if (previewError || !preview) {
    return (
      <div>
        <h2 className="text-3xl font-semibold tracking-tight text-ink">
          Invite unavailable
        </h2>
        <p className="mt-2 text-[15px] leading-6 text-muted">
          This invitation link is invalid, expired, or has already been used.
        </p>
        <Alert className="mt-6">{previewError}</Alert>
        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand hover:text-brand-hover">
            Sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-3xl font-semibold tracking-tight text-ink">
        Join {preview.companyName}
      </h2>
      <p className="mt-2 text-[15px] leading-6 text-muted">
        {preview.inviterName} invited you to join as a{" "}
        {roleLabel(preview.role).toLowerCase()}. Create your account to get
        started.
      </p>

      <div className="mt-6 rounded-[24px] bg-brand-soft p-5 text-sm">
        <div className="flex justify-between gap-4">
          <span className="text-muted">Workspace</span>
          <span className="font-medium text-ink">{preview.companyName}</span>
        </div>
        <div className="mt-2 flex justify-between gap-4">
          <span className="text-muted">Your email</span>
          <span className="font-medium text-ink">{preview.email}</span>
        </div>
        <div className="mt-2 flex justify-between gap-4">
          <span className="text-muted">Role</span>
          <span className="font-medium text-ink">{roleLabel(preview.role)}</span>
        </div>
        <div className="mt-2 flex justify-between gap-4">
          <span className="text-muted">Expires</span>
          <span className="font-medium text-ink">
            {formatDate(preview.expiresAt)}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4" noValidate>
        {formError ? (
          <Alert title="Couldn't join workspace">{formError}</Alert>
        ) : null}

        <Input
          name="name"
          label="Full name"
          autoComplete="name"
          placeholder="Sara Ahmed"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <PasswordInput
          name="password"
          label="Password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        <Button type="submit" loading={isSubmitting} className="mt-2">
          {isSubmitting ? "Joining workspace..." : "Accept invite"}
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
