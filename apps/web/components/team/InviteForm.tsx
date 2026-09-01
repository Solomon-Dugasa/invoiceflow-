"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { getTeamErrorMessage } from "@/lib/team-errors";
import { inviteMember } from "@/lib/team";
import type { Role } from "@/lib/types";

type InviteFormProps = {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function InviteForm({ open, onClose, onSuccess }: InviteFormProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Exclude<Role, "OWNER">>("ACCOUNTANT");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;

    setEmail("");
    setRole("ACCOUNTANT");
    setError("");
  }, [open]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError("Please enter an email address.");
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);

    try {
      await inviteMember({ email: trimmedEmail, role });
      onSuccess();
      onClose();
    } catch (submitError) {
      setError(getTeamErrorMessage(submitError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Invite teammate"
      description="Send an email invitation to join your workspace. Invites expire after 24 hours."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {error ? <Alert>{error}</Alert> : null}

        <Input
          name="email"
          type="email"
          label="Email address"
          placeholder="colleague@company.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />

        <Select
          name="role"
          label="Role"
          value={role}
          onChange={(event) =>
            setRole(event.target.value as Exclude<Role, "OWNER">)
          }
        >
          <option value="ACCOUNTANT">Accountant</option>
          <option value="VIEWER">Viewer</option>
        </Select>

        <div className="rounded-2xl bg-canvas px-4 py-3 text-sm text-muted">
          <p>
            <span className="font-medium text-ink">Accountant</span> can manage
            clients and invoices.
          </p>
          <p className="mt-2">
            <span className="font-medium text-ink">Viewer</span> has read-only
            access to the workspace.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isSubmitting ? "Sending..." : "Send invite"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
