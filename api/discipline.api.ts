import apiClinet from "@/lib/apiCilent"

export function getAllDiscipline() {
  return apiClinet("/discipline/all")
}
