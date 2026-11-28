import apiClinet from "@/lib/apiCilent"
import { IClassroomQuery } from "@/types/classroom.types"

export function getAllBuildingsApi() {
  return apiClinet("/common/academic-building/all", {
    credentials: "include",
  })
}

export function getAllClassroomsApi(query?: IClassroomQuery | null) {
  return apiClinet("/common/classroom/all", {
    credentials: "include",
    query: query ?? undefined,
  })
}
