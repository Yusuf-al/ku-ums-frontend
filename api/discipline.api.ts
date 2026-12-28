import apiClinet from "@/lib/apiCilent"
import type { IOrganizationPayload } from "@/types/organization.types"

export function getAllDiscipline() {
  return apiClinet("/discipline/all")
}

export function createDisciplineApi(
  payload: IOrganizationPayload & { schoolId: string }
) {
  return apiClinet("/discipline/create-discipline", {
    credentials: "include",
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export function updateDisciplineApi({
  id,
  payload,
}: {
  id: string
  payload: IOrganizationPayload
}) {
  return apiClinet(`/discipline/update/${id}`, {
    credentials: "include",
    method: "PATCH",
    body: JSON.stringify(payload),
  })
}
