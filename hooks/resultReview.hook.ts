import {
  approveAndSubmitDisciplineApi,
  approveStudentResultApi,
  getDisciplineReviewApi,
  getReviewOverviewApi,
  publishTermResultsApi,
  returnDisciplineResultsApi,
  returnStudentResultApi,
  submitDisciplineResultsApi,
} from "@/api/resultReview.api"
import {
  IDisciplineReview,
  IReturnStudentPayload,
  IReviewOverview,
  IReviewQuery,
} from "@/types/resultReview.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { TERM_KEYS } from "./term.hook"

export const REVIEW_KEYS = {
  overview: ["result-review-overview"] as const,
  discipline: ["result-review-discipline"] as const,
}

export function useReviewOverview(termId: string | null) {
  return useQuery({
    queryKey: [...REVIEW_KEYS.overview, termId],
    queryFn: async () => {
      const res = (await getReviewOverviewApi(termId as string)) as {
        data: IReviewOverview
      }
      return res.data
    },
    enabled: !!termId,
    retry: false,
  })
}

/** `disciplineId` is for the super admin; staff get their own discipline */
export function useDisciplineReview(
  termId: string | null,
  query: IReviewQuery,
  disciplineId?: string
) {
  return useQuery({
    queryKey: [...REVIEW_KEYS.discipline, termId, disciplineId, query],
    queryFn: async () => {
      const res = (await getDisciplineReviewApi(
        termId as string,
        query,
        disciplineId
      )) as { data: IDisciplineReview }
      return res.data
    },
    // Keep the list while a filter loads, but never another term or discipline
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[1] === termId &&
      previousQuery?.queryKey[2] === disciplineId
        ? previousData
        : undefined,
    enabled: !!termId,
    retry: false,
  })
}

/** Refetches after a failure too: it usually means someone else was faster */
function useReviewInvalidation() {
  const queryClient = useQueryClient()

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: REVIEW_KEYS.overview }),
      queryClient.invalidateQueries({ queryKey: REVIEW_KEYS.discipline }),
    ])
}

export function useApproveStudentResult(termId: string) {
  const invalidate = useReviewInvalidation()

  return useMutation({
    mutationFn: (enrollmentId: string) =>
      approveStudentResultApi(termId, enrollmentId),
    onSettled: invalidate,
  })
}

export function useReturnStudentResult(termId: string) {
  const invalidate = useReviewInvalidation()

  return useMutation({
    mutationFn: ({
      enrollmentId,
      payload,
    }: {
      enrollmentId: string
      payload: IReturnStudentPayload
    }) => returnStudentResultApi(termId, enrollmentId, payload),
    onSettled: invalidate,
  })
}

export function useSubmitDisciplineResults(termId: string) {
  const invalidate = useReviewInvalidation()

  return useMutation({
    mutationFn: () => submitDisciplineResultsApi(termId),
    onSettled: invalidate,
  })
}

export function useApproveAndSubmitDiscipline(termId: string) {
  const invalidate = useReviewInvalidation()

  return useMutation({
    mutationFn: (reviewToken: string) =>
      approveAndSubmitDisciplineApi(termId, reviewToken),
    onSettled: invalidate,
  })
}

export function useReturnDisciplineResults(termId: string) {
  const invalidate = useReviewInvalidation()

  return useMutation({
    mutationFn: ({
      disciplineId,
      remarks,
    }: {
      disciplineId: string
      remarks: string
    }) => returnDisciplineResultsApi(termId, disciplineId, remarks),
    onSettled: invalidate,
  })
}

export function usePublishTermResults(termId: string) {
  const queryClient = useQueryClient()
  const invalidate = useReviewInvalidation()

  return useMutation({
    mutationFn: () => publishTermResultsApi(termId),
    onSettled: () =>
      Promise.all([
        invalidate(),
        queryClient.invalidateQueries({ queryKey: TERM_KEYS.terms }),
      ]),
  })
}
