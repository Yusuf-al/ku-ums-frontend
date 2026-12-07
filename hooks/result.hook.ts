import { generateCourseResultsApi } from "@/api/result.api"
import { IGenerateCourseResultPayload } from "@/types/result.types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export const courseResultKeys = {
  preview: (offeredCourseId: string) =>
    ["course-result-preview", offeredCourseId] as const,
}

export function useCourseResultPreview(offeredCourseId: string) {
  return useQuery({
    queryKey: courseResultKeys.preview(offeredCourseId),
    queryFn: () => generateCourseResultsApi(offeredCourseId, { dryRun: true }),
    enabled: !!offeredCourseId,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
    retry: false,
  })
}

export function useGenerateCourseResults(offeredCourseId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: IGenerateCourseResultPayload) =>
      generateCourseResultsApi(offeredCourseId, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: courseResultKeys.preview(offeredCourseId),
      }),
  })
}
