import apiClinet from "@/lib/apiCilent"

export function getAllSchoolApi() {
  return apiClinet("/school/all")
}
