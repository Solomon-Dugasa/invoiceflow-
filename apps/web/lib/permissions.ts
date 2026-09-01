import type { Role } from "@/lib/types";

export function canManageClients(role: Role) {
  return role === "OWNER" || role === "ACCOUNTANT";
}

export function canManageInvoices(role: Role) {
  return role === "OWNER" || role === "ACCOUNTANT";
}

export function canDeleteClients(role: Role) {
  return role === "OWNER";
}

export function canManageTeam(role: Role) {
  return role === "OWNER";
}

export function roleLabel(role: Role) {
  if (role === "OWNER") return "Owner";
  if (role === "ACCOUNTANT") return "Accountant";
  return "Viewer";
}
