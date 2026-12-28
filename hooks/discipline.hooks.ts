import {
  assignHeadApi,
  createDisciplineApi,
  getAllDiscipline,
  getDisciplineProfileApi,
  removeHeadApi,
  updateDisciplineApi,
} from "@/api/discipline.api"
import { useAuth } from "@/context/auth.context"
import { DISCIPLINE_KEYS, SCHOOL_KEYS } from "@/lib/organization.keys"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export function useDisciplines() {
  return useQuery({
    queryKey: DISCIPLINE_KEYS.list(),
    queryFn: () => getAllDiscipline(),
    placeholderData: (previousData) => previousData,
  })
}

/** For staff forms: staff can only manage their own discipline */
export function useManagedDisciplines() {
  const { user } = useAuth()
  const ownId: string | undefined =
    user?.role === "STAFF" ? user.staffProfile?.disciplineId : undefined

  return useQuery({
    queryKey: DISCIPLINE_KEYS.list(),
    queryFn: () => getAllDiscipline(),
    select: (response) =>
      ownId
        ? {
            ...response,
            data: response.data.filter(
              (discipline: { id: string }) => discipline.id === ownId
            ),
          }
        : response,
  })
}

export function useDisciplineProfile(id: string) {
  return useQuery({
    queryKey: DISCIPLINE_KEYS.detail(id),
    queryFn: async () => (await getDisciplineProfileApi(id)).data,
    enabled: !!id,
    retry: false,
  })
}

/** School profiles list their disciplines and heads, so both are refreshed */
function useDisciplineInvalidation() {
  const queryClient = useQueryClient()

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: DISCIPLINE_KEYS.all }),
      queryClient.invalidateQueries({ queryKey: SCHOOL_KEYS.all }),
    ])
}

export function useCreateDiscipline() {
  const invalidate = useDisciplineInvalidation()

  return useMutation({ mutationFn: createDisciplineApi, onSuccess: invalidate })
}

export function useUpdateDiscipline() {
  const invalidate = useDisciplineInvalidation()

  return useMutation({ mutationFn: updateDisciplineApi, onSuccess: invalidate })
}

/** Refetches after a failure too: the teacher may just have got another post */
export function useAssignHead() {
  const invalidate = useDisciplineInvalidation()

  return useMutation({ mutationFn: assignHeadApi, onSettled: invalidate })
}

export function useRemoveHead() {
  const invalidate = useDisciplineInvalidation()

  return useMutation({ mutationFn: removeHeadApi, onSettled: invalidate })
}
