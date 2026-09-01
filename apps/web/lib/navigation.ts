export type NavItem = {
  href: string;
  label: string;
  icon: "dashboard" | "clients" | "invoices" | "team";
};

export const mainNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/clients", label: "Clients", icon: "clients" },
  { href: "/invoices", label: "Invoices", icon: "invoices" },
  { href: "/team", label: "Team", icon: "team" },
];
