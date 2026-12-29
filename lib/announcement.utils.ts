import type {
  AnnouncementAuthority,
  AnnouncementDecision,
  AnnouncementScope,
  AnnouncementStatus,
  IAnnouncement,
  IApprovalStep,
} from "@/types/announcement.types"

export const SCOPE_LABELS: Record<AnnouncementScope, string> = {
  ADMISSION_SESSION: "Admission session",
  DISCIPLINE: "Discipline",
  SCHOOL: "School",
  UNIVERSITY: "University",
}

export const SCOPES = Object.keys(SCOPE_LABELS) as AnnouncementScope[]

export const AUTHORITY_LABELS: Record<AnnouncementAuthority, string> = {
  STAFF: "Staff",
  DISCIPLINE_HEAD: "Discipline Head",
  SCHOOL_DEAN: "School Dean",
  SUPER_ADMIN: "Super Admin",
}

export const ANNOUNCEMENT_STATUS: Record<
  AnnouncementStatus,
  { label: string; className: string }
> = {
  PENDING_APPROVAL: {
    label: "Waiting for approval",
    className: "bg-amber-100 text-amber-800",
  },
  PUBLISHED: {
    label: "Published",
    className: "bg-emerald-100 text-emerald-700",
  },
  REJECTED: { label: "Rejected", className: "bg-red-100 text-red-700" },
  WITHDRAWN: {
    label: "Withdrawn",
    className: "bg-muted text-muted-foreground",
  },
}

export const DECISION_LABELS: Record<AnnouncementDecision, string> = {
  WAITING: "Next",
  PENDING: "Waiting for a decision",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  SKIPPED: "Not needed",
}

/** "Session 2025-2026 · Computer Science and Engineering Discipline" */
export function getAudience(
  announcement: Pick<
    IAnnouncement,
    "scope" | "admissionSession" | "discipline" | "school"
  >
) {
  const { scope, admissionSession, discipline, school } = announcement

  if (scope === "UNIVERSITY") return "Whole university"
  if (scope === "SCHOOL") return school?.name ?? SCOPE_LABELS.SCHOOL
  if (scope === "DISCIPLINE") return discipline?.name ?? SCOPE_LABELS.DISCIPLINE
  return `Session ${admissionSession} · ${discipline?.name ?? "All disciplines"}`
}

/** "School Dean, Life Science School" */
export function getPost({ level, place }: IApprovalStep) {
  return place
    ? `${AUTHORITY_LABELS[level]}, ${place}`
    : AUTHORITY_LABELS[level]
}
