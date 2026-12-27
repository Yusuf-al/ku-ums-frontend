export const DESIGNATION_LABELS: Record<string, string> = {
  PROFESSOR: "Professor",
  ASSOCIATE_PROFESSOR: "Associate Professor",
  ASSISTANT_PROFESSOR: "Assistant Professor",
  LECTURER: "Lecturer",
  GUEST_LECTURER: "Guest Lecturer",
}

export const EMPLOYMENT_STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Active",
  ON_LEAVE: "On Leave",
  RESIGNED: "Resigned",
  TERMINATED: "Terminated",
}

export function getDesignationLabel(value?: string | null) {
  if (!value) return ""
  return DESIGNATION_LABELS[value] ?? value.replaceAll("_", " ")
}

export function getEmploymentStatusLabel(value?: string | null) {
  if (!value) return "Unknown"
  return EMPLOYMENT_STATUS_LABELS[value] ?? value.replaceAll("_", " ")
}

/** "Computer Science and Engineering Discipline" -> "Computer Science and Engineering" */
export function cleanDisciplineName(name?: string | null) {
  return name ? name.replace(/\s+discipline$/i, "").trim() : ""
}

/**
 * Dates arrive as UTC-midnight ISO strings, so format in UTC
 * to avoid the day shifting with the viewer's timezone.
 */
export function formatDate(
  date?: string | null,
  month: "short" | "long" = "short"
) {
  if (!date) return "Not provided"

  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return "Not provided"

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month,
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed)
}
