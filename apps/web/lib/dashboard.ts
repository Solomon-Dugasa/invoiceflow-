import { api } from "@/lib/api";
import type { DashboardResponse } from "@/lib/types";

export function fetchDashboard() {
  return api<DashboardResponse>("/api/dashboard");
}
