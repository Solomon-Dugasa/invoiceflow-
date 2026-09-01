import { api } from "@/lib/api";
import type {
  AcceptInviteInput,
  AcceptInviteResponse,
  InviteInput,
  InvitePreviewResponse,
  MembersResponse,
  PendingInvitesResponse,
  TeamMember,
} from "@/lib/types";

export function fetchMembers() {
  return api<MembersResponse>("/api/users");
}

export function fetchPendingInvites() {
  return api<PendingInvitesResponse>("/api/users/invites");
}

export function inviteMember(input: InviteInput) {
  return api<{ message: string }>("/api/users/invite", {
    method: "POST",
    body: input,
  });
}

export function revokeInvite(id: string) {
  return api<{ message: string }>(`/api/users/invites/${id}`, {
    method: "DELETE",
  });
}

export function changeMemberRole(id: string, role: TeamMember["role"]) {
  return api<{ message: string; member: TeamMember }>(`/api/users/${id}/role`, {
    method: "PUT",
    body: { role },
  });
}

export function removeMember(id: string) {
  return api<{ message: string }>(`/api/users/${id}`, {
    method: "DELETE",
  });
}

export function fetchInvitePreview(token: string) {
  return api<InvitePreviewResponse>(`/api/users/invite/${token}`, {
    token: null,
  });
}

export function acceptInvite(input: AcceptInviteInput) {
  return api<AcceptInviteResponse>("/api/users/accept-invite", {
    method: "POST",
    body: input,
    token: null,
  });
}
