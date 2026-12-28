import {
  assignDeanApi,
  createSchoolApi,
  getAllSchoolApi,
  getSchoolProfileApi,
  removeDeanApi,
  updateSchoolApi,
} from "@/api/school.api"
import { DISCIPLINE_KEYS, SCHOOL_KEYS } from "@/lib/organization.keys"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export function useSchools() {
  return useQuery({
    queryKey: SCHOOL_KEYS.list(),
    queryFn: () => getAllSchoolApi(),
    placeholderData: (previousData) => previousData,
  })
}

export function useSchoolProfile(id: string) {
  return useQuery({
    queryKey: SCHOOL_KEYS.detail(id),
    queryFn: async () => (await getSchoolProfileApi(id)).data,
    enabled: !!id,
    retry: false,
  })
}

/** Disciplines carry the name of their school, so both are refreshed */
function useSchoolInvalidation() {
  const queryClient = useQueryClient()

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: SCHOOL_KEYS.all }),
      queryClient.invalidateQueries({ queryKey: DISCIPLINE_KEYS.all }),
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

/** Refetches after a failure too: the teacher may just have got another post */
export function useAssignDean() {
  const invalidate = useSchoolInvalidation()

  return useMutation({ mutationFn: assignDeanApi, onSettled: invalidate })
}

export function useRemoveDean() {
  const invalidate = useSchoolInvalidation()

  return useMutation({ mutationFn: removeDeanApi, onSettled: invalidate })
}
