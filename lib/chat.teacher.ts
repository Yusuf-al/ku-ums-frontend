/**
 * Adapter between the teacher's assigned-courses payload and the chat UI.
 *
 * I could not see the response shape of `useTeacherAssignCourses`, so this reads it defensively.
 * If your payload differs, adjust ONLY `toTeacherChatCourses` below.
 *
 * What it understands (any of these):
 *   [ { id | offeredCourseId, course: { courseCode, title }, chatGroup? } ]
 *   [ { offeredCourse: { id, course: {...}, chatGroup? } } ]
 *   either of the above wrapped as { data: [...] }
 *
 * `hasGroup`:
 *   true      -> the payload has a chatGroup object
 *   false     -> the payload has `chatGroup: null`   (no route is created)
 *   undefined -> the payload does not include the field; the hook then asks the API.
 */

export const TEACHER_CHATS_ROUTE = "/teacher/dashboard/chats"

export const teacherCourseChatHref = (offeredCourseId: string) =>
  `${TEACHER_CHATS_ROUTE}/course/${offeredCourseId}`

export interface TeacherChatCourse {
  /** OfferedCourse id: what the backend's by-course endpoint expects. */
  offeredCourseId: string
  code: string
  title: string
  hasGroup: boolean | undefined
}

type Obj = Record<string, unknown>

const asObj = (value: unknown): Obj | null =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Obj)
    : null

const asStr = (value: unknown): string | undefined =>
  typeof value === "string" && value.length > 0 ? value : undefined

export function toTeacherChatCourses(payload: unknown): TeacherChatCourse[] {
  const root = asObj(payload)
  const wrapped = root ? root.data : undefined
  const list: unknown[] = Array.isArray(payload)
    ? payload
    : Array.isArray(wrapped)
      ? wrapped
      : []

  const seen = new Set<string>()
  const courses: TeacherChatCourse[] = []

  for (const raw of list) {
    const item = asObj(raw)
    if (!item) continue

    const offered = asObj(item.offeredCourse)
    const course = asObj(item.course) ?? asObj(offered?.course)

    const offeredCourseId =
      asStr(item.offeredCourseId) ?? asStr(offered?.id) ?? asStr(item.id)

    // A teacher can appear on several rows for one course: keep one.
    if (!offeredCourseId || seen.has(offeredCourseId)) continue
    seen.add(offeredCourseId)

    let chatGroup: unknown = undefined
    if ("chatGroup" in item) chatGroup = item.chatGroup
    else if (offered && "chatGroup" in offered) chatGroup = offered.chatGroup

    courses.push({
      offeredCourseId,
      code: asStr(course?.courseCode) ?? asStr(course?.code) ?? "Course",
      title: asStr(course?.title) ?? asStr(course?.name) ?? "",
      hasGroup: chatGroup === undefined ? undefined : chatGroup !== null,
    })
  }

  return courses
}
