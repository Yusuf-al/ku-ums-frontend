import apiClinet from "@/lib/apiCilent"
import {
  IRegistrationRequestQuery,
  ITerm,
  ITermRegistrationPayload,
  IUpdateTermPayload,
  TermRegistrationStatus,
} from "@/types/term.types"

export function createTermApi(payload: ITerm) {
  return apiClinet("/academic-term/create-term", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export function getAllTermApi() {
  return apiClinet(`/academic-term/all`, {
    credentials: "include",
  })
}

export const updateTermApi = async (
  termId: string,
  payload: IUpdateTermPayload
) => {
  return apiClinet(`/academic-term/update/${termId}`, {
    method: "PATCH",
    credentials: "include",
    body: JSON.stringify(payload),
  })
}

export function getTermCompletionCheckApi(termId: string) {
  return apiClinet(`/academic-term/${termId}/completion-check`, {
    credentials: "include",
  })
}

export function completeTermApi(termId: string) {
  return apiClinet(`/academic-term/${termId}/complete`, {
    method: "POST",
    credentials: "include",
  })
}

export const termRegistrationApi = async (
  payload: ITermRegistrationPayload
) => {
  return apiClinet(`/academic-term/term-registration`, {
    method: "POST",
    credentials: "include",
    body: JSON.stringify(payload),
  })
}

export function getAllRegistrationRequestApi(
  query?: IRegistrationRequestQuery | null
) {
  return apiClinet(`/academic-term/term-registration/all`, {
    credentials: "include",
    query: query ?? undefined,
  })
}

export const termRegistrationStatusUpdateApi = async (
  registrationId: string,
  payload: {
    status: TermRegistrationStatus
  }
) => {
  return apiClinet(
    `/academic-term/term-registration/status/${registrationId}`,
    {
      method: "PATCH",
      credentials: "include",
      body: JSON.stringify(payload),
    }
  )
}

export const multipleRegistrationStatusUpdateApi = async (payload: {
  ids: string[]
  status: TermRegistrationStatus
}) => {
  return apiClinet(`/academic-term/term-registration/status/all`, {
    method: "PATCH",
    credentials: "include",
    body: JSON.stringify(payload),
  })
}
