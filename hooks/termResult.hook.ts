import {
  getMyCumulativeResultApi,
  getMyTermResultApi,
} from "@/api/termResult.api"
import { useQuery } from "@tanstack/react-query"

export function useMyCumulativeResult() {
  return useQuery({
    queryKey: ["student-cumulative-result"],
    queryFn: getMyCumulativeResultApi,
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useMyTermResult(
  termId: string | null,
  includeAssessments = true
) {
  return useQuery({
    queryKey: ["student-term-result", termId, includeAssessments],
    queryFn: () => getMyTermResultApi(termId as string, includeAssessments),
    enabled: !!termId,
    retry: false,
    refetchOnWindowFocus: false,
  })
}
