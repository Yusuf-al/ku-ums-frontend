import type {
  IReportCourse,
  IReportStudent,
  StudentAlertTopic,
  StudentReportStatus,
} from "@/types/studentReport.types"

export const REPORT_STATUS: Record<
  StudentReportStatus,
  { label: string; className: string }
> = {
  AT_RISK: { label: "At risk", className: "bg-red-100 text-red-700" },
  WATCH: { label: "Watch", className: "bg-amber-100 text-amber-800" },
  ON_TRACK: { label: "On track", className: "bg-emerald-100 text-emerald-700" },
  NO_DATA: { label: "No data yet", className: "bg-muted text-foreground" },
}

export const ALERT_TOPICS: Record<StudentAlertTopic, string> = {
  ATTENDANCE: "Attendance",
  ASSESSMENT: "CT and assessments",
  OVERALL_STUDY: "Overall study",
}

const codesOf = (courses: IReportCourse[]) =>
  courses.map((course) => course.courseCode).join(", ")

/** Courses in which the student is in the red */
export const getLowCourses = ({ courses }: IReportStudent) => ({
  attendance: courses.filter((c) => c.attendance.level === "LOW"),
  assessment: courses.filter((c) => c.assessment.level === "LOW"),
})

/** What staff most likely want to write about */
export const getDefaultTopic = (student: IReportStudent): StudentAlertTopic => {
  const low = getLowCourses(student)
  if (low.attendance.length && low.assessment.length) return "OVERALL_STUDY"
  if (low.attendance.length) return "ATTENDANCE"
  return low.assessment.length ? "ASSESSMENT" : "OVERALL_STUDY"
}

/** A first draft, which staff can change. Names the courses, never the marks. */
export const getDefaultMessage = (
  student: IReportStudent,
  topic: StudentAlertTopic
) => {
  const low = getLowCourses(student)
  const attendance = codesOf(low.attendance)
  const assessment = codesOf(low.assessment)

  if (topic === "ATTENDANCE") {
    return `Your attendance${attendance ? ` in ${attendance}` : ""} is low. Please attend your classes regularly. If you have a problem, contact your discipline office.`
  }
  if (topic === "ASSESSMENT") {
    return `Your CT and assessment marks${assessment ? ` in ${assessment}` : ""} need improvement. Please prepare well for the next assessment and ask your course teacher for help.`
  }
  const details = [
    attendance && `Your attendance is low in ${attendance}.`,
    assessment && `Your CT and assessment marks are weak in ${assessment}.`,
  ].filter(Boolean)

  return [
    ...details,
    "Please give more attention to your studies this term and contact your discipline office if you need help.",
  ].join(" ")
}
