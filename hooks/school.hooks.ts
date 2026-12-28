import {
  createSchoolApi,
  getAllSchoolApi,
  updateSchoolApi,
} from "@/api/school.api"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export function useSchools() {
  return useQuery({
    queryKey: ["all-schools"],
    queryFn: () => getAllSchoolApi(),
    placeholderData: (previousData) => previousData,
  })
}

/** Disciplines carry the name of their school, so both lists are refreshed */
function useSchoolInvalidation() {
  const queryClient = useQueryClient()

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["all-schools"] }),
      queryClient.invalidateQueries({ queryKey: ["all-disciplines"] }),
    ])
}

export function useCreateSchool() {
  const invalidate = useSchoolInvalidation()

  return useMutation({ mutationFn: createSchoolApi, onSuccess: invalidate })
}

export function useUpdateSchool() {
  const invalidate = useSchoolInvalidation()

  return useMutation({ mutationFn: updateSchoolApi, onSuccess: invalidate })
}
