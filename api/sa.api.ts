import apiClinet from "@/lib/apiCilent"
import { getInitialPassword } from "@/lib/storage"
import { IStaff } from "@/types/sa.types"

export function createStaffApi(payload: IStaff) {
  return apiClinet("/super-admin/staff/create-staff", {
    method: "POST",
    body: JSON.stringify({
      ...payload,
      initialPassword: getInitialPassword(payload.userId),
    }),
  })
}
