import {
  getStaffDashboardApi,
  getSuperAdminDashboardApi,
} from "@/api/dashboard.api"
import { useQuery } from "@tanstack/react-query"

// staleTime 0: after approving something, the dashboard shows the new numbers

export function useStaffDashboard() {
  return useQuery({
    queryKey: ["dashboard", "staff"],
    queryFn: async () => (await getStaffDashboardApi()).data,
    staleTime: 0,
  })
}

export function useSuperAdminDashboard() {
  return useQuery({
    queryKey: ["dashboard", "super-admin"],
    queryFn: async () => (await getSuperAdminDashboardApi()).data,
    staleTime: 0,
  })
}
