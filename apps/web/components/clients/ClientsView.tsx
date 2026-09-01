"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClientForm } from "@/components/clients/ClientForm";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchInput } from "@/components/ui/SearchInput";
import { useAuth } from "@/context/AuthContext";
import { getClientErrorMessage } from "@/lib/client-errors";
import { deleteClient, fetchClients } from "@/lib/clients";
import { canDeleteClients, canManageClients } from "@/lib/permissions";
import type { Client } from "@/lib/types";

export function ClientsView() {
  const router = useRouter();
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [search, setSearch] = useState("");

  const canManage = user ? canManageClients(user.role) : false;
  const canDelete = user ? canDeleteClients(user.role) : false;

  const filteredClients = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return clients;

    return clients.filter((client) => {
      return (
        client.name.toLowerCase().includes(query) ||
        client.email.toLowerCase().includes(query) ||
        (client.phone?.toLowerCase().includes(query) ?? false)
      );
    });
  }, [clients, search]);

  const loadClients = useCallback(async () => {
    setError("");

    try {
      const data = await fetchClients();
      setClients(data.clients);
    } catch (loadError) {
      setError(getClientErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  function openCreateForm() {
    setEditingClient(null);
    setFormOpen(true);
  }

  function openEditForm(client: Client) {
    setEditingClient(client);
    setFormOpen(true);
  }

  async function handleDelete(client: Client) {
    const confirmed = window.confirm(
      `Delete ${client.name}? This cannot be undone.`,
    );

    if (!confirmed) return;

    setError("");

    try {
      await deleteClient(client.id);
      await loadClients();
    } catch (deleteError) {
      setError(getClientErrorMessage(deleteError));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        description="Manage the customers you send invoices to."
        action={
          canManage ? (
            <Button fullWidth={false} onClick={openCreateForm} className="px-5">
              Add client
            </Button>
          ) : null
        }
      />

      {clients.length > 0 ? (
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search clients by name, email, or phone"
        />
      ) : null}

      {error ? <Alert title="Something went wrong">{error}</Alert> : null}

      {isLoading ? (
        <div className="rounded-[24px] bg-surface p-10 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
          <div className="mx-auto size-8 animate-spin rounded-full border-2 border-brand/20 border-t-brand" />
        </div>
      ) : clients.length === 0 ? (
        <EmptyState
          title="No clients yet"
          description={
            canManage
              ? "Add your first client to start creating invoices for them."
              : "Clients will appear here once your team adds them."
          }
          action={
            canManage ? (
              <Button fullWidth={false} onClick={openCreateForm} className="px-5">
                Add client
              </Button>
            ) : null
          }
        />
      ) : filteredClients.length === 0 ? (
        <EmptyState
          title="No clients found"
          description="Try a different search term or add a new client."
          action={
            canManage ? (
              <Button fullWidth={false} onClick={openCreateForm} className="px-5">
                Add client
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="overflow-hidden rounded-[24px] bg-surface shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-line/80 bg-canvas/60 text-muted">
                <tr>
                  <th className="px-5 py-4 font-medium">Name</th>
                  <th className="px-5 py-4 font-medium">Email</th>
                  <th className="px-5 py-4 font-medium">Phone</th>
                  <th className="px-5 py-4 font-medium">Invoices</th>
                  {canManage ? (
                    <th className="px-5 py-4 font-medium text-right">Actions</th>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client) => (
                  <tr
                    key={client.id}
                    onClick={() => router.push(`/clients/${client.id}`)}
                    className="cursor-pointer border-b border-line/60 transition-colors last:border-b-0 hover:bg-canvas/50"
                  >
                    <td className="px-5 py-4">
                      <Link
                        href={`/clients/${client.id}`}
                        onClick={(event) => event.stopPropagation()}
                        className="block"
                      >
                        <p className="font-medium text-ink">{client.name}</p>
                        <p className="text-xs text-muted">{client.currency}</p>
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-muted">{client.email}</td>
                    <td className="px-5 py-4 text-muted">
                      {client.phone || "—"}
                    </td>
                    <td className="px-5 py-4 text-ink">
                      {client._count?.invoices ?? 0}
                    </td>
                    {canManage ? (
                      <td className="px-5 py-4" onClick={(event) => event.stopPropagation()}>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(client)}
                            className="rounded-full px-3 py-1.5 text-sm font-medium text-brand transition-colors hover:bg-brand-soft"
                          >
                            Edit
                          </button>
                          {canDelete ? (
                            <button
                              type="button"
                              onClick={() => handleDelete(client)}
                              className="rounded-full px-3 py-1.5 text-sm font-medium text-danger transition-colors hover:bg-danger-soft"
                            >
                              Delete
                            </button>
                          ) : null}
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ClientForm
        open={formOpen}
        client={editingClient}
        onClose={() => setFormOpen(false)}
        onSuccess={loadClients}
      />
    </div>
  );
}
