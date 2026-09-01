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

export type ClientInvoiceSummary = {
  id: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  total: number;
  dueDate: string;
  createdAt: string;
};

export type ClientDetail = Client & {
  invoices: ClientInvoiceSummary[];
};

export type ClientDetailResponse = {
  client: ClientDetail;
};

export type InvoiceStatus = "DRAFT" | "SENT" | "PAID" | "OVERDUE";

export type DashboardStats = {
  totalRevenue: number;
  monthRevenue: number;
  overdueCount: number;
  overdueAmount: number;
  paidThisMonth: number;
  totalClients: number;
  invoicesByStatus: Record<InvoiceStatus, number>;
};

export type RecentInvoice = {
  id: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  total: number;
  dueDate: string;
  createdAt: string;
  client: {
    name: string;
    email: string;
  };
};

export type DashboardResponse = {
  stats: DashboardStats;
  recentInvoices: RecentInvoice[];
  revenueChart: Array<{ month: string; revenue: number }>;
};

export type InvoiceItem = {
  id?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount?: number;
};

export type Invoice = {
  id: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  dueDate: string;
  subtotal: number;
  tax: number;
  total: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  clientId: string;
  client: {
    id: string;
    name: string;
    email: string;
  };
  items: InvoiceItem[];
};

export type InvoicesResponse = {
  invoices: Invoice[];
};

export type InvoiceResponse = {
  invoice: Invoice;
};

export type InvoiceItemInput = {
  description: string;
  quantity: number;
  unitPrice: number;
};

export type InvoiceInput = {
  clientId: string;
  dueDate: string;
  taxRate?: number;
  notes?: string;
  items: InvoiceItemInput[];
};

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
};

export type MembersResponse = {
  members: TeamMember[];
};

export type PendingInvite = {
  id: string;
  email: string;
  role: Role;
  createdAt: string;
  expiresAt: string;
  invitedBy: {
    name: string;
  };
};

export type PendingInvitesResponse = {
  invites: PendingInvite[];
};

export type InvitePreview = {
  email: string;
  role: Role;
  companyName: string;
  inviterName: string;
  expiresAt: string;
};

export type InvitePreviewResponse = {
  invite: InvitePreview;
};

export type InviteInput = {
  email: string;
  role: Exclude<Role, "OWNER">;
};

export type AcceptInviteInput = {
  token: string;
  name: string;
  password: string;
};

export type AcceptInviteResponse = {
  message: string;
  user: AuthUser;
};
