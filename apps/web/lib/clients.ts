import { api } from "@/lib/api";
import type {
  ClientDetailResponse,
  ClientInput,
  ClientResponse,
  ClientsResponse,
} from "@/lib/types";

export function fetchClients() {
  return api<ClientsResponse>("/api/clients");
}

export function createClient(input: ClientInput) {
  return api<ClientResponse>("/api/clients", {
    method: "POST",
    body: input,
  });
}

export function updateClient(id: string, input: ClientInput) {
  return api<ClientResponse>(`/api/clients/${id}`, {
    method: "PUT",
    body: input,
  });
}

export function deleteClient(id: string) {
  return api<{ message: string }>(`/api/clients/${id}`, {
    method: "DELETE",
  });
}

export function fetchClient(id: string) {
  return api<ClientDetailResponse>(`/api/clients/${id}`);
}
