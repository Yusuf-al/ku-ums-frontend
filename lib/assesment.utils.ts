import {
  AssessmentSection,
  AssessmentStatus,
  AssessmentType,
} from "@/types/assesment.types"

export const ASSESSMENT_TYPES: { value: AssessmentType; label: string }[] = [
  { value: "CONTINUOUS_ASSESSMENT", label: "Continuous Assessment" },
  { value: "ATTENDANCE", label: "Attendance" },
  { value: "MIDTERM", label: "Midterm" },
  { value: "FINAL_EXAM", label: "Final Exam" },
  { value: "QUIZ", label: "Quiz" },
  { value: "ASSIGNMENT", label: "Assignment" },
  { value: "PRESENTATION", label: "Presentation" },
  { value: "LAB", label: "Lab" },
  { value: "VIVA", label: "Viva" },
  { value: "OTHER", label: "Other" },
]

/** Their marks are entered on the Create Result page, not as an assessment */
export const isResultPageType = (type?: string | null) =>
  type === "ATTENDANCE" || type === "FINAL_EXAM"

export const CREATABLE_ASSESSMENT_TYPES = ASSESSMENT_TYPES.filter(
  (type) => !isResultPageType(type.value)
)

export const ASSESSMENT_SECTIONS: {
  value: AssessmentSection
  label: string
  badge: string
}[] = [
  {
    value: "SECTION_1",
    label: "Section 1",
    badge: "border-sky-200 bg-sky-50 text-sky-700",
  },
  {
    value: "SECTION_2",
    label: "Section 2",
    badge: "border-orange-200 bg-orange-50 text-orange-700",
  },
]

const SECTION_EXEMPT_TYPES = ["ATTENDANCE", "MIDTERM", "FINAL_EXAM"]

/** Attendance, midterm and final exam never belong to a section */
export const isSectionExempt = (type?: string | null) =>
  !!type && SECTION_EXEMPT_TYPES.includes(type)

/** "Section 1", "No section" (exempt) or "Section not set" (needs fixing) */
export function getSectionLabel(
  type?: string | null,
  section?: AssessmentSection | null
) {
  if (isSectionExempt(type)) return "No section"
  return (
    ASSESSMENT_SECTIONS.find((item) => item.value === section)?.label ??
    "Section not set"
  )
}

export type SectionFilterValue = "ALL" | AssessmentSection | "NONE"

export const matchesSectionFilter = (
  assessment: { section?: AssessmentSection | null },
  filter: SectionFilterValue
) =>
  filter === "ALL" ||
  (filter === "NONE" ? !assessment.section : assessment.section === filter)

export const ASSESSMENT_STATUSES: { value: AssessmentStatus; label: string }[] =
  [
    { value: "PLANNED", label: "Planned" },
    { value: "IN_PROGRESS", label: "In Progress" },
    { value: "COMPLETED", label: "Completed" },
    { value: "CANCELLED", label: "Cancelled" },
  ]

export function getAssessmentTypeLabel(value?: string | null) {
  if (!value) return ""
  return (
    ASSESSMENT_TYPES.find((type) => type.value === value)?.label ??
    value.replaceAll("_", " ")
  )
}

export function formatStatus(value?: string | null) {
  return value ? value.replaceAll("_", " ") : "Unknown"
}

/** Decimal strings like "20.00" -> 20 */
export function toNumber(value: number | string | null | undefined) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function getInitials(name: string) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "S"
  )
}

/** "Computer Science and Engineering Discipline" -> "Computer Science and Engineering" */
export function cleanDisciplineName(name?: string | null) {
  return name ? name.replace(/\s+discipline$/i, "").trim() : ""
}

export const getAdmissionYear = (date?: string) => {
  if (!date) return "—"
  const d = new Date(date)
  return Number.isNaN(d.getTime()) ? "—" : String(d.getUTCFullYear())
}

export const STATUS_STYLES: Record<string, { badge: string; dot: string }> = {
  PLANNED: {
    badge: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  IN_PROGRESS: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  COMPLETED: {
    badge: "border-blue-200 bg-blue-50 text-blue-700",
    dot: "bg-blue-500",
  },
  CANCELLED: {
    badge: "border-red-200 bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
}

export const DEFAULT_STATUS_STYLE = {
  badge: "border-slate-200 bg-slate-100 text-slate-600",
  dot: "bg-slate-400",
}
