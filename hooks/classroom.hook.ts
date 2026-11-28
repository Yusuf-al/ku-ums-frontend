"use client"

import { getAllBuildingsApi, getAllClassroomsApi } from "@/api/classroom.api"
import { IClassroomQuery } from "@/types/classroom.types"
import { useQuery } from "@tanstack/react-query"

export const academicFacilityKeys = {
  buildings: ["academic-buildings"] as const,
  classrooms: (query?: IClassroomQuery | null) =>
    ["classrooms", query ?? {}] as const,
}

export function useAcademicBuildings() {
  return useQuery({
    queryKey: academicFacilityKeys.buildings,
    queryFn: () => getAllBuildingsApi(),
    staleTime: 5 * 60 * 1000, // buildings rarely change
  })
}

export function useClassrooms(query?: IClassroomQuery | null) {
  return useQuery({
    queryKey: academicFacilityKeys.classrooms(query),
    queryFn: () => getAllClassroomsApi(query),
    staleTime: 60 * 1000,
  })
}
