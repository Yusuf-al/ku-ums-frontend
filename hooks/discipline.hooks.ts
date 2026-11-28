import { getAllDiscipline } from "@/api/discipline.api"

import { useQuery } from "@tanstack/react-query"

export function useDisciplines() {
  return useQuery({
    queryKey: ["all-disciplines"],
    queryFn: () => getAllDiscipline(),
    placeholderData: (previousData) => previousData,
  })
}
