import {
  addTeacherToofferedCourseApi,
  cancelOfferedCourseApi,
  createCourseAssessmentApi,
  createNewCourseApi,
  getAllCoursesApi,
  getofferedCourseApi,
  getOfferedCoursesApi,
  multipleOfferedCourseStatusUpdateApi,
  offerCourseApi,
  offerMultipleCoursesApi,
  removeTeacherfromCourseApi,
  updateCourseStatusApi,
  updateOfferedCourseApi,
} from "@/api/course.api"
import type { IOfferedCourse } from "@/types/offered-course.types"
import {
  ICourse,
  ICourseQuery,
  ICreateCourseAssessment,
  IOfferedCourseFilters,
  OfferedCourseStatus,
} from "@/types/course.types"
import {
  QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"

import { classScheduleKeys } from "@/hooks/cs.hooks"

export const COURSE_KEYS = {
  courses: ["all-courses"] as const,
  offeredCourses: ["all-Offered-courses"] as const,
  singleOfferedCourses: ["single-Offered-courses"] as const,
}

export const assignedCourseKey = (courseId: string) =>
  ["assigned-course-data", courseId] as const

export const singleOfferedCourseKey = (offeredCourseId: string) =>
  [...COURSE_KEYS.singleOfferedCourses, offeredCourseId] as const

export const OFFERED_COURSE_KEY = COURSE_KEYS.offeredCourses

const refreshCourses = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: COURSE_KEYS.courses })

const refreshOfferedCourses = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: COURSE_KEYS.offeredCourses }),
    queryClient.invalidateQueries({
      queryKey: COURSE_KEYS.singleOfferedCourses,
    }),
  ])

export function useCourses(
  query?: ICourseQuery | null,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: [...COURSE_KEYS.courses, query],
    queryFn: () => getAllCoursesApi(query),
    placeholderData: (previousData) => previousData,
    enabled: options?.enabled ?? true,
  })
}

export function useCreateCourse() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createNewCourseApi,
    onSuccess: () => refreshCourses(queryClient),
  })
}

export function useUpdateCourseStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateCourseStatusApi,
    onSuccess: () =>
      // A course's status can also show up on its offerings
      Promise.all([
        refreshCourses(queryClient),
        refreshOfferedCourses(queryClient),
      ]),
  })
}

export function useOfferCourse() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: offerCourseApi,
    onSuccess: () =>
      // New offering shows in the offered list, and the course list
      // may show whether a course is already offered
      Promise.all([
        refreshOfferedCourses(queryClient),
        refreshCourses(queryClient),
      ]),
  })
}

export function useOfferMultipleCourses() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: offerMultipleCoursesApi,
    onSuccess: () =>
      Promise.all([
        refreshOfferedCourses(queryClient),
        refreshCourses(queryClient),
      ]),
  })
}

export function useCreateCourseAssessment(courseId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: ICreateCourseAssessment) =>
      createCourseAssessmentApi(courseId, payload),

    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: assignedCourseKey(courseId) }),
  })
}

export function useOfferedCourses(
  query?: IOfferedCourseFilters | null,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: [...COURSE_KEYS.offeredCourses, query],
    queryFn: () => getOfferedCoursesApi(query),
    placeholderData: (previousData) => previousData,
    enabled: options?.enabled ?? true,
  })
}

/** The backend sends at most 100 rows at a time, and some lists need every one */
async function loadAllPages<T>(
  loadPage: (
    page: number
  ) => Promise<{ data?: T[]; meta?: { totalPages?: number } }>
) {
  const first = await loadPage(1)
  const rest = await Promise.all(
    Array.from({ length: (first.meta?.totalPages ?? 1) - 1 }, (_, i) =>
      loadPage(i + 2)
    )
  )
  return [first, ...rest].flatMap((response) => response.data ?? [])
}

export function useAllActiveCourses(options: { enabled: boolean }) {
  return useQuery({
    queryKey: [...COURSE_KEYS.courses, "every-active"],
    queryFn: () =>
      loadAllPages<ICourse>((page) =>
        getAllCoursesApi({
          status: "ACTIVE",
          sortBy: "courseCode",
          sortOrder: "asc",
          page,
          limit: 100,
        })
      ),
    ...options,
  })
}

export function useAllOfferedCourses(
  filters: IOfferedCourseFilters,
  options: { enabled: boolean }
) {
  return useQuery({
    queryKey: [...COURSE_KEYS.offeredCourses, "every", filters],
    queryFn: () =>
      loadAllPages<IOfferedCourse>((page) =>
        getOfferedCoursesApi({ ...filters, page, limit: 100 })
      ),
    ...options,
  })
}

export function useSingleOfferedCourse(offeredCourseID: string) {
  return useQuery({
    queryKey: singleOfferedCourseKey(offeredCourseID),
    queryFn: () => getofferedCourseApi(offeredCourseID),
    placeholderData: (previousData) => previousData,
    enabled: !!offeredCourseID,
  })
}

export function useAssignTeachersToOfferedCourse(offeredCourseId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: {
      teacherIds: string[]
      leadInstructorId?: string
    }) => addTeacherToofferedCourseApi(offeredCourseId, payload),

    onSuccess: () => refreshOfferedCourses(queryClient),
  })
}

export function useRemoveTeacherFromOfferedCourse(offeredCourseId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: { teacherId: string }) =>
      removeTeacherfromCourseApi(offeredCourseId, payload),

    onSuccess: () => refreshOfferedCourses(queryClient),
  })
}

export function useUpdateOfferedCourse() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateOfferedCourseApi,
    // Also after an error: the list was out of date then
    onSettled: () =>
      Promise.all([
        refreshOfferedCourses(queryClient),
        queryClient.invalidateQueries({ queryKey: classScheduleKeys.all }),
      ]),
  })
}

export function useCancelOfferedCourse() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: cancelOfferedCourseApi,
    // Its classes are deleted with it, and the course can be offered again
    onSettled: () =>
      Promise.all([
        refreshOfferedCourses(queryClient),
        refreshCourses(queryClient),
        queryClient.invalidateQueries({ queryKey: classScheduleKeys.all }),
      ]),
  })
}

export function useOfferedCourseStatusUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: { ids: string[]; status: OfferedCourseStatus }) =>
      multipleOfferedCourseStatusUpdateApi(payload),

    onSuccess: (res) => {
      const updatedCount = res?.data?.updatedCount
      const notFoundIds: string[] = res?.data?.notFoundIds ?? []

      toast.success(
        updatedCount !== undefined
          ? `${updatedCount} offered course${updatedCount === 1 ? "" : "s"} updated`
          : (res?.message ?? "Offered course status updated")
      )

      if (notFoundIds.length) {
        toast.warning(`${notFoundIds.length} offered course(s) were not found`)
      }

      return refreshOfferedCourses(queryClient)
    },

    onError: (error) => {
      toast.error(error?.message ?? "Failed to update offered course status")
    },
  })
}
