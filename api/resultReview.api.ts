import apiClinet from "@/lib/apiCilent"
import { IReturnStudentPayload, IReviewQuery } from "@/types/resultReview.types"

const BASE = "/result-review/terms"

export function getReviewOverviewApi(termId: string) {
  return apiClinet(`${BASE}/${termId}/overview`, {
    credentials: "include",
  })
}

/** Staff always get their own discipline; only the super admin passes one */
export function getDisciplineReviewApi(
  termId: string,
  query: IReviewQuery,
  disciplineId?: string
) {
  return apiClinet(`${BASE}/${termId}`, {
    credentials: "include",
    query: { ...query, disciplineId },
  })
}

export function approveStudentResultApi(termId: string, enrollmentId: string) {
  return apiClinet(`${BASE}/${termId}/students/${enrollmentId}/approve`, {
    method: "PATCH",
    credentials: "include",
    body: JSON.stringify({}),
  })
}

export function returnStudentResultApi(
  termId: string,
  enrollmentId: string,
  payload: IReturnStudentPayload
) {
  return apiClinet(`${BASE}/${termId}/students/${enrollmentId}/return`, {
    method: "PATCH",
    credentials: "include",
    body: JSON.stringify(payload),
  })
}

export function submitDisciplineResultsApi(termId: string) {
  return apiClinet(`${BASE}/${termId}/submit`, {
    method: "POST",
    credentials: "include",
  })
}

/** Current term only; `reviewToken` comes from the review that was on screen */
export function approveAndSubmitDisciplineApi(
  termId: string,
  reviewToken: string
) {
  return apiClinet(`${BASE}/${termId}/approve-and-submit`, {
    method: "POST",
    credentials: "include",
    body: JSON.stringify({ reviewToken }),
  })
}

export function returnDisciplineResultsApi(
  termId: string,
  disciplineId: string,
  remarks: string
) {
  return apiClinet(`${BASE}/${termId}/disciplines/${disciplineId}/return`, {
    method: "PATCH",
    credentials: "include",
    body: JSON.stringify({ remarks }),
  })
}

export function publishTermResultsApi(termId: string) {
  return apiClinet(`/term-results/terms/${termId}/publish`, {
    method: "POST",
    credentials: "include",
  })
}
