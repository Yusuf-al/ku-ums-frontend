"use client"

import { useMemo } from "react"
import { useQueries } from "@tanstack/react-query"

import { chatApi } from "@/api/chat.api"
import { useTeacherAssignCourses } from "@/hooks/teacher.hook"
import {
  teacherCourseChatHref,
  toTeacherChatCourses,
} from "@/lib/chat.teacher"
import type { ChatCourseItem } from "@/app/(student-dashboard)/student/_components/chat_components/chat-course-list"

/**
 * The teacher's courses that actually HAVE a chat group.
 * A course without a group (chatGroup === null / 404 from the API) is left out,
 * so no sidebar link and no card is created for it.
 *
 * - If the assigned-courses payload includes `chatGroup`, that decides (no extra requests).
 * - Otherwise each course is verified once via GET /chat/groups/by-course/:id.
 *   It uses the same query key as the chat room, so opening a room reuses the result.
 */
export function useTeacherChatCourses() {
  const { data, isPending: loadingCourses } = useTeacherAssignCourses()

  const courses = useMemo(() => toTeacherChatCourses(data), [data])

  const checks = useQueries({
    queries: courses.map((course) => ({
      queryKey: ["chat", "group", course.offeredCourseId],
      queryFn: () => chatApi.getGroupByCourse(course.offeredCourseId),
      enabled: course.hasGroup === undefined,
      retry: false,
      staleTime: 5 * 60_000,
    })),
  })

  const items = useMemo<ChatCourseItem[]>(
    () =>
      courses.flatMap((course, index) => {
        const check = checks[index]
        const exists =
          course.hasGroup ?? (check?.isSuccess ? true : false)

        return exists
          ? [
              {
                id: course.offeredCourseId,
                code: course.code,
                title: course.title,
                href: teacherCourseChatHref(course.offeredCourseId),
              },
            ]
          : []
      }),
    [courses, checks]
  )

  const isLoading =
    loadingCourses ||
    courses.some(
      (course, index) => course.hasGroup === undefined && checks[index]?.isLoading
    )

  return { items, isLoading }
}
