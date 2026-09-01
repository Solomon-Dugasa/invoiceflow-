"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { getClientErrorMessage } from "@/lib/client-errors";
import { createClient, updateClient } from "@/lib/clients";
import type { Client } from "@/lib/types";

type ClientFormProps = {
  open: boolean;
  client?: Client | null;
  onClose: () => void;
  onSuccess: () => void;
};

type FormState = {
  name: string;
  email: string;
  phone: string;
  address: string;
  currency: string;
};

const emptyForm: FormState = {
  name: "",
  email: "",
  phone: "",
  address: "",
  currency: "USD",
};

export function ClientForm({
  open,
  client,
  onClose,
  onSuccess,
}: ClientFormProps) {
  const isEditing = Boolean(client);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;

    setError("");
    setForm(
      client
        ? {
            name: client.name,
            email: client.email,
            phone: client.phone ?? "",
            address: client.address ?? "",
            currency: client.currency,
          }
        : emptyForm,
    );
  }, [open, client]);

  function update(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim()) {
      setError("Please enter a client name and email address.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        address: form.address.trim() || undefined,
        currency: form.currency,
      };

      if (isEditing && client) {
        await updateClient(client.id, payload);
      } else {
        await createClient(payload);
      }

      onSuccess();
      onClose();
    } catch (submitError) {
      setError(getClientErrorMessage(submitError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit client" : "Add client"}
      description={
        isEditing
          ? "Update your client's contact details."
          : "Save a customer you can invoice later."
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {error ? <Alert>{error}</Alert> : null}

        <Input
          name="name"
          label="Client name"
          placeholder="Acme Studio"
          value={form.name}
          onChange={(event) => update("name", event.target.value)}
        />
        <Input
          name="email"
          type="email"
          label="Email"
          placeholder="billing@acme.com"
          value={form.email}
          onChange={(event) => update("email", event.target.value)}
        />
        <Input
          name="phone"
          label="Phone"
          placeholder="Optional"
          value={form.phone}
          onChange={(event) => update("phone", event.target.value)}
        />
        <Input
          name="address"
          label="Address"
          placeholder="Optional"
          value={form.address}
          onChange={(event) => update("address", event.target.value)}
        />
        <Select
          name="currency"
          label="Currency"
          value={form.currency}
          onChange={(event) => update("currency", event.target.value)}
        >
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
          <option value="GBP">GBP</option>
          <option value="ETB">ETB</option>
        </Select>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isSubmitting
              ? "Saving..."
              : isEditing
                ? "Save changes"
                : "Add client"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
