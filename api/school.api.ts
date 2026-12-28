import apiClinet from "@/lib/apiCilent"
import type { IOrganizationPayload } from "@/types/organization.types"

export function getAllSchoolApi() {
  return apiClinet("/school/all")
}

export function createSchoolApi(payload: IOrganizationPayload) {
  return apiClinet("/school/create-school", {
    credentials: "include",
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export function updateSchoolApi({
  id,
  payload,
}: {
  id: string
  payload: IOrganizationPayload
}) {
  return apiClinet(`/school/update/${id}`, {
    credentials: "include",
    method: "PATCH",
    body: JSON.stringify(payload),
  })
}
