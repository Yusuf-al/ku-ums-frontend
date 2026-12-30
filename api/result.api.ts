// api/course-result.api.ts
import apiClinet from "@/lib/apiCilent"
import { IGenerateCourseResultPayload } from "@/types/result.types"

export function generateCourseResultsApi(
  offeredCourseId: string,
  payload: IGenerateCourseResultPayload
) {
  return apiClinet(`/result/${offeredCourseId}/results/generate`, {
    method: "POST",
    credentials: "include",
    body: payload,
  })
}
