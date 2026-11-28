const DESIGNATION_LABELS: Record<string, string> = {
  PROFESSOR: "Professor",
  ASSOCIATE_PROFESSOR: "Associate Professor",
  ASSISTANT_PROFESSOR: "Assistant Professor",
  LECTURER: "Lecturer",
  GUEST_LECTURER: "Guest Lecturer",
}

export function getDesignationLabel(value?: string | null) {
  if (!value) return ""
  return DESIGNATION_LABELS[value] ?? value.replaceAll("_", " ")
}

export function getInitials(name: string) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "T"
  )
}

/** "Computer Science and Engineering Discipline" -> "Computer Science and Engineering" */
export function cleanDisciplineName(name?: string | null) {
  return name ? name.replace(/\s+discipline$/i, "").trim() : ""
}

export const STATUS_STYLES: Record<string, { badge: string; dot: string }> = {
  PLANNED: {
    badge: "border-sky-200 bg-sky-50 text-sky-700",
    dot: "bg-sky-500",
  },
  ONGOING: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  COMPLETED: {
    badge: "border-slate-200 bg-slate-100 text-slate-600",
    dot: "bg-slate-400",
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
