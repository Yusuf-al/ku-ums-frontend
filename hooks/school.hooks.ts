import { getAllSchoolApi } from "@/api/school.api"

import { useQuery } from "@tanstack/react-query"

export function useSchools() {
  return useQuery({
    queryKey: ["all-schools"],
    queryFn: () => getAllSchoolApi(),
    placeholderData: (previousData) => previousData,
  })
}
