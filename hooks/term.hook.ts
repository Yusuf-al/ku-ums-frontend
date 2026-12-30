import {
  completeTermApi,
  createTermApi,
  getAllRegistrationRequestApi,
  getAllTermApi,
  getTermCompletionCheckApi,
  multipleRegistrationStatusUpdateApi,
  termRegistrationApi,
  termRegistrationStatusUpdateApi,
  updateTermApi,
} from "@/api/term.api"
import {
  IRegistrationRequestQuery,
  ITermCompletionCheck,
  IUpdateTermPayload,
  TermRegistrationStatus,
} from "@/types/term.types"
import { COURSE_KEYS } from "@/hooks/courses.hook"
import { PAYMENT_KEYS } from "@/hooks/payment.hook"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

// Single source of truth for query keys, so a mutation can never
// invalidate a key that the query doesn't actually use.
export const TERM_KEYS = {
  terms: ["all-terms"] as const,
  completionCheck: ["term-completion-check"] as const,
  registrationRequests: ["all-registration-requests"] as const,
}

export function useCreateTerm() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createTermApi,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: TERM_KEYS.terms }),
  })
}

export function useUpdateTerm() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      termId,
      payload,
    }: {
      termId: string
      payload: IUpdateTermPayload
    }) => updateTermApi(termId, payload),
    // Which courses are offered depends on the current term
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: TERM_KEYS.terms }),
        queryClient.invalidateQueries({ queryKey: COURSE_KEYS.courses }),
      ]),
  })
}

/** What completing the term would delete and keep. Always read fresh. */
export function useTermCompletionCheck(termId: string) {
  return useQuery({
    queryKey: [...TERM_KEYS.completionCheck, termId],
    queryFn: async () => {
      const res = (await getTermCompletionCheckApi(termId)) as {
        data: ITermCompletionCheck
      }
      return res.data
    },
    retry: false,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
  })
}

export function useCompleteTerm() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: completeTermApi,
    // Schedules, routines and offered courses are gone, so nothing cached is safe
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useTerms() {
  return useQuery({
    queryKey: TERM_KEYS.terms,
    queryFn: () => getAllTermApi(),
    placeholderData: (previousData) => previousData,
  })
}

export function useTermRegistration() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: termRegistrationApi,
    // Registering also creates the bill of the term
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: TERM_KEYS.registrationRequests,
        }),
        queryClient.invalidateQueries({ queryKey: PAYMENT_KEYS.mine }),
      ]),
  })
}

export function useRegistrationStatusUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      registrationId,
      payload,
    }: {
      registrationId: string
      payload: {
        status: TermRegistrationStatus
      }
    }) => termRegistrationStatusUpdateApi(registrationId, payload),

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: TERM_KEYS.registrationRequests,
      }),
  })
}

export function useRegistrationRequest(
  query?: IRegistrationRequestQuery | null
) {
  return useQuery({
    queryKey: [...TERM_KEYS.registrationRequests, query],
    queryFn: () => getAllRegistrationRequestApi(query),
    placeholderData: (previousData) => previousData,
  })
}

export const useUpdateRegistrationStatus = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: { ids: string[]; status: TermRegistrationStatus }) =>
      multipleRegistrationStatusUpdateApi(payload),

    onSuccess: (res) => {
      const updatedCount = res?.data?.updatedCount
      const notFoundIds: string[] = res?.data?.notFoundIds ?? []

      toast.success(
        updatedCount !== undefined
          ? `${updatedCount} registration${updatedCount === 1 ? "" : "s"} updated`
          : (res?.message ?? "Registration status updated")
      )

      if (notFoundIds.length) {
        toast.warning(`${notFoundIds.length} registration(s) were not found`)
      }

      return queryClient.invalidateQueries({
        queryKey: TERM_KEYS.registrationRequests,
      })
    },

    onError: (error) => {
      toast.error(error?.message ?? "Failed to update registration status")
    },
  })
}
