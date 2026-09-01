"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { fetchClients } from "@/lib/clients";
import { formatCurrency } from "@/lib/format";
import { getInvoiceErrorMessage } from "@/lib/invoice-errors";
import { createInvoice, updateInvoice } from "@/lib/invoices";
import type { Client, Invoice, InvoiceItemInput } from "@/lib/types";

type InvoiceFormProps = {
  open: boolean;
  invoice?: Invoice | null;
  defaultClientId?: string | null;
  onClose: () => void;
  onSuccess: () => void;
};

type LineItem = InvoiceItemInput & { key: string };

function emptyLineItem(): LineItem {
  return {
    key: crypto.randomUUID(),
    description: "",
    quantity: 1,
    unitPrice: 0,
  };
}

export function InvoiceForm({
  open,
  invoice,
  defaultClientId,
  onClose,
  onSuccess,
}: InvoiceFormProps) {
  const isEditing = Boolean(invoice);
  const [clients, setClients] = useState<Client[]>([]);
  const [clientId, setClientId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [taxRate, setTaxRate] = useState("0");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<LineItem[]>([emptyLineItem()]);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;

    fetchClients()
      .then((data) => setClients(data.clients))
      .catch(() => setClients([]));
  }, [open]);

  useEffect(() => {
    if (!open) return;

    setError("");

    if (invoice) {
      setClientId(invoice.clientId);
      setDueDate(invoice.dueDate.slice(0, 10));
      setTaxRate(
        invoice.subtotal > 0
          ? String(Math.round((invoice.tax / invoice.subtotal) * 100))
          : "0",
      );
      setNotes(invoice.notes ?? "");
      setItems(
        invoice.items.map((item) => ({
          key: item.id ?? crypto.randomUUID(),
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
      );
    } else {
      setClientId(defaultClientId ?? "");
      setDueDate("");
      setTaxRate("0");
      setNotes("");
      setItems([emptyLineItem()]);
    }
  }, [open, invoice, defaultClientId]);

  function updateItem(
    key: string,
    field: keyof InvoiceItemInput,
    value: string,
  ) {
    setItems((current) =>
      current.map((item) =>
        item.key === key
          ? {
              ...item,
              [field]:
                field === "description" ? value : Number(value) || 0,
            }
          : item,
      ),
    );
  }

  function addItem() {
    setItems((current) => [...current, emptyLineItem()]);
  }

  function removeItem(key: string) {
    setItems((current) =>
      current.length === 1 ? current : current.filter((item) => item.key !== key),
    );
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );
  const taxAmount = subtotal * ((Number(taxRate) || 0) / 100);
  const total = subtotal + taxAmount;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!clientId || !dueDate) {
      setError("Choose a client and due date.");
      return;
    }

    const payloadItems = items.filter(
      (item) => item.description.trim() && item.quantity > 0,
    );

    if (payloadItems.length === 0) {
      setError("Add at least one line item with a description.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        clientId,
        dueDate,
        taxRate: Number(taxRate) || 0,
        notes: notes.trim() || undefined,
        items: payloadItems.map(({ description, quantity, unitPrice }) => ({
          description: description.trim(),
          quantity,
          unitPrice,
        })),
      };

      if (isEditing && invoice) {
        await updateInvoice(invoice.id, payload);
      } else {
        await createInvoice(payload);
      }

      onSuccess();
      onClose();
    } catch (submitError) {
      setError(getInvoiceErrorMessage(submitError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={isEditing ? "Edit invoice" : "Create invoice"}
      description={
        isEditing
          ? "Update this draft invoice before sending it to your client."
          : "Add line items, set a due date, and save the invoice as a draft."
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {error ? <Alert>{error}</Alert> : null}

        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-4">
            <Select
              name="clientId"
              label="Bill to"
              value={clientId}
              onChange={(event) => setClientId(event.target.value)}
              disabled={isEditing}
            >
              <option value="">Select a client</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name} · {client.email}
                </option>
              ))}
            </Select>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                name="dueDate"
                type="date"
                label="Due date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
              <Input
                name="taxRate"
                type="number"
                min="0"
                step="0.01"
                label="Tax rate (%)"
                value={taxRate}
                onChange={(event) => setTaxRate(event.target.value)}
              />
            </div>

            <Input
              name="notes"
              label="Notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Payment terms, bank details, or a message for the client"
            />
          </div>

          <div className="rounded-[24px] bg-brand-soft p-5">
            <p className="text-sm font-medium text-brand">Invoice summary</p>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Tax</span>
                <span>{formatCurrency(taxAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-brand/15 pt-3 text-lg font-semibold text-ink">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ink">Line items</p>
              <p className="text-sm text-muted">
                Describe each product or service you are billing for.
              </p>
            </div>
            <button
              type="button"
              onClick={addItem}
              className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
            >
              Add line
            </button>
          </div>

          <div className="overflow-hidden rounded-[20px] border border-line/80">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-canvas/80 text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Description</th>
                    <th className="w-24 px-4 py-3 font-medium">Qty</th>
                    <th className="w-32 px-4 py-3 font-medium">Unit price</th>
                    <th className="w-28 px-4 py-3 font-medium">Amount</th>
                    <th className="w-16 px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.key} className="border-t border-line/70">
                      <td className="px-4 py-3">
                        <input
                          value={item.description}
                          onChange={(event) =>
                            updateItem(item.key, "description", event.target.value)
                          }
                          placeholder="Consulting services"
                          className="h-10 w-full rounded-xl border border-transparent bg-canvas px-3 text-ink outline-none focus:border-brand focus:bg-surface"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(event) =>
                            updateItem(item.key, "quantity", event.target.value)
                          }
                          className="h-10 w-full rounded-xl border border-transparent bg-canvas px-3 text-ink outline-none focus:border-brand focus:bg-surface"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unitPrice}
                          onChange={(event) =>
                            updateItem(item.key, "unitPrice", event.target.value)
                          }
                          className="h-10 w-full rounded-xl border border-transparent bg-canvas px-3 text-ink outline-none focus:border-brand focus:bg-surface"
                        />
                      </td>
                      <td className="px-4 py-3 font-medium text-ink">
                        {formatCurrency(item.quantity * item.unitPrice)}
                      </td>
                      <td className="px-4 py-3">
                        {items.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            className="text-sm font-medium text-danger hover:underline"
                          >
                            Remove
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-line/80 pt-5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="px-6"
          >
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting} fullWidth={false} className="px-6">
            {isSubmitting
              ? "Saving..."
              : isEditing
                ? "Save invoice"
                : "Create invoice"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
