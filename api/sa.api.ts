import apiClinet from "@/lib/apiCilent"
import { IStaff } from "@/types/sa.types"

export function createStaffApi(payload: IStaff) {
  console.log(JSON.stringify(payload))

  return apiClinet("/super-admin/staff/create-staff", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}
