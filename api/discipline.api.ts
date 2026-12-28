import apiClinet from "@/lib/apiCilent"
import type {
  IAppointLeader,
  IOrganizationPayload,
  IDisciplineProfile,
} from "@/types/organization.types"
import type { IApiResponse } from "@/types/termResult.types"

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

/** Public: works without a login */
export function getDisciplineProfileApi(id: string) {
  return apiClinet<IApiResponse<IDisciplineProfile>>(`/discipline/${id}`)
}

export function assignHeadApi({ id, teacherId }: IAppointLeader) {
  return apiClinet<IApiResponse<IDisciplineProfile>>(
    `/discipline/assign-head/${id}`,
    {
      credentials: "include",
      method: "PATCH",
      body: { teacherId },
    }
  )
}

export function removeHeadApi(id: string) {
  return apiClinet<IApiResponse<IDisciplineProfile>>(
    `/discipline/remove-head/${id}`,
    {
      credentials: "include",
      method: "DELETE",
    }
  )
}
