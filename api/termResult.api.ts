import apiClinet from "@/lib/apiCilent"

const BASE = "/term-results"

export function getMyCumulativeResultApi() {
  return apiClinet(`${BASE}/my/cumulative`, {
    credentials: "include",
  })
}

export function getMyTermResultApi(termId: string, includeAssessments = false) {
  const qs = includeAssessments ? "?includeAssessments=true" : ""
  return apiClinet(`${BASE}/my/terms/${termId}${qs}`, {
    credentials: "include",
  })
}
