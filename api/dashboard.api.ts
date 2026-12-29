import apiClinet from "@/lib/apiCilent"
import type {
  IStaffDashboard,
  ISuperAdminDashboard,
} from "@/types/dashboard.types"
import type { IApiResponse } from "@/types/termResult.types"

const BASE = "/dashboard"

export function getStaffDashboardApi() {
  return apiClinet<IApiResponse<IStaffDashboard>>(`${BASE}/staff`)
}

export function getSuperAdminDashboardApi() {
  return apiClinet<IApiResponse<ISuperAdminDashboard>>(`${BASE}/super-admin`)
}
