import apiClinet from "@/lib/apiCilent"
import type {
  IAppointLeader,
  IOrganizationPayload,
  ISchoolProfile,
} from "@/types/organization.types"
import type { IApiResponse } from "@/types/termResult.types"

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

/** Public: works without a login */
export function getSchoolProfileApi(id: string) {
  return apiClinet<IApiResponse<ISchoolProfile>>(`/school/${id}`)
}

export function assignDeanApi({ id, teacherId }: IAppointLeader) {
  return apiClinet<IApiResponse<ISchoolProfile>>(`/school/assign-dean/${id}`, {
    credentials: "include",
    method: "PATCH",
    body: { teacherId },
  })
}

export function removeDeanApi(id: string) {
  return apiClinet<IApiResponse<ISchoolProfile>>(`/school/remove-dean/${id}`, {
    credentials: "include",
    method: "DELETE",
  })
}
