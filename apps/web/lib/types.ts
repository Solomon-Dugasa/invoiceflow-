export type Role = "OWNER" | "ACCOUNTANT" | "VIEWER";
export type Plan = "FREE" | "PRO";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

export type AuthTenant = {
  id: string;
  name: string;
  slug: string;
  plan: Plan;
};

export type AuthResponse = {
  message: string;
  token: string;
  user: AuthUser;
  tenant: AuthTenant;
};

export type MeResponse = {
  user: AuthUser;
  tenant: AuthTenant;
};

export type Client = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  currency: string;
  createdAt: string;
  _count?: {
    invoices: number;
  };
};

export type ClientsResponse = {
  clients: Client[];
};

export type ClientResponse = {
  client: Client;
};

export type ClientInput = {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  currency?: string;
};
