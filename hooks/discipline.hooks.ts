import {
  createDisciplineApi,
  getAllDiscipline,
  updateDisciplineApi,
} from "@/api/discipline.api"
import { useAuth } from "@/context/auth.context"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export function useDisciplines() {
  return useQuery({
    queryKey: ["all-disciplines"],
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
    queryKey: ["all-disciplines"],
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

export function useCreateDiscipline() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createDisciplineApi,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["all-disciplines"] }),
  })
}

export function useUpdateDiscipline() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateDisciplineApi,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["all-disciplines"] }),
  })
}
