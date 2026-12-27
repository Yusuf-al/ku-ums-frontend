import { getAllDiscipline } from "@/api/discipline.api"
import { useAuth } from "@/context/auth.context"

import { useQuery } from "@tanstack/react-query"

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
