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
