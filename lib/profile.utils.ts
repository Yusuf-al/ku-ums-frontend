import {
  ChangeRequestStatus,
  ProfileField,
  ProfileValues,
} from "@/types/profile.types"
import { formatDate } from "./formateDate"
import { formatStatus } from "./formatStatus"

interface IFieldRule {
  label: string
  max: number
  min?: number // 0 = may be left empty
  type?: "text" | "email" | "tel" | "date" | "select"
  wide?: boolean
}

/** Same limits as profile.validation.ts in the backend */
export const FIELD_RULES: Record<ProfileField, IFieldRule> = {
  name: { label: "Full name", max: 150, min: 2 },
  email: { label: "Email", max: 255, min: 3, type: "email" },
  phone: { label: "Phone", max: 30, min: 7, type: "tel" },
  dateOfBirth: { label: "Date of birth", max: 10, min: 10, type: "date" },
  fatherName: { label: "Father's name", max: 100, min: 2 },
  motherName: { label: "Mother's name", max: 100, min: 2 },
  district: { label: "District", max: 100, min: 2 },
  upazilla: { label: "Upazila", max: 100, min: 2 },
  officeLocation: { label: "Office location", max: 150, min: 0 },
  address: { label: "Address", max: 500, min: 0, wide: true },
  jobTitle: { label: "Job title", max: 120, min: 1 },
  employmentStatus: {
    label: "Employment status",
    max: 20,
    min: 1,
    type: "select",
  },
  disciplineId: {
    label: "Discipline",
    max: 40,
    min: 1,
    type: "select",
    wide: true,
  },
}

export const STUDENT_FIELDS: ProfileField[] = [
  "name",
  "email",
  "phone",
  "dateOfBirth",
  "fatherName",
  "motherName",
  "district",
  "upazilla",
  "address",
]

export const TEACHER_FIELDS: ProfileField[] = [
  "name",
  "email",
  "phone",
  "officeLocation",
  "dateOfBirth",
  "fatherName",
  "motherName",
  "district",
  "upazilla",
  "address",
]

export const STAFF_FIELDS = STUDENT_FIELDS

/** What the super admin can change on top of the staff member's own fields */
export const STAFF_ADMIN_FIELDS: ProfileField[] = [
  ...STUDENT_FIELDS,
  "jobTitle",
  "employmentStatus",
  "disciplineId",
]

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^\+?[\d\s-]{6,29}$/

/** Error message, or null when the value is fine */
export function getFieldError(field: ProfileField, value: string) {
  const { label, max, min = 0, type } = FIELD_RULES[field]
  const text = value.trim()

  if (!text) return min ? `${label} is required` : null
  if (text.length < min) return `At least ${min} characters`
  if (text.length > max) return `At most ${max} characters`
  if (type === "email" && !EMAIL.test(text)) return "Enter a valid email"
  if (type === "tel" && !PHONE.test(text)) return "Enter a valid phone number"
  if (type === "date" && text >= new Date().toISOString().slice(0, 10))
    return "Must be in the past"
  return null
}

/** Current values of the form fields, from any of the profile responses */
export function getProfileValues(
  profile: { user: object },
  fields: ProfileField[]
): ProfileValues {
  const source: Record<string, unknown> = { ...profile, ...profile.user }

  return Object.fromEntries(
    fields.map((field) => {
      const value = String(source[field] ?? "")
      return [field, field === "dateOfBirth" ? value.slice(0, 10) : value]
    })
  )
}

/** Only the fields that differ from `current` */
export function getChangedValues(
  values: ProfileValues,
  current: ProfileValues
): ProfileValues {
  return Object.fromEntries(
    Object.entries(values)
      .map(([field, value]) => [field, value.trim()])
      .filter(([field, value]) => value !== current[field as ProfileField])
  )
}

export function formatFieldValue(field: ProfileField, value: string | null) {
  if (!value) return "Empty"
  if (field === "dateOfBirth") return formatDate(value)
  if (field === "employmentStatus") return formatStatus(value)
  return value
}

export const REQUEST_STATUS: Record<
  ChangeRequestStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: "Waiting for staff",
    className: "bg-muted text-foreground",
  },
  APPROVED: {
    label: "Approved, not saved yet",
    className: "bg-amber-100 text-amber-800",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-emerald-100 text-emerald-700",
  },
  REJECTED: { label: "Rejected", className: "bg-red-100 text-red-700" },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-muted text-muted-foreground",
  },
}

/** The backend's own message; ofetch puts it in error.data */
export function getApiError(
  error: unknown,
  fallback = "Something went wrong. Please try again."
) {
  const { data, message } = (error ?? {}) as {
    data?: { message?: string }
    message?: string
  }
  return data?.message ?? message ?? fallback
}
