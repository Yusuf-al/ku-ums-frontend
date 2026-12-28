import { IStudentProfileInput } from "@/types/student.type"

export const USER_KEY = "ku-ums-user-create-draft"
export const PROFILE_KEY = "ku-ums-student-profile-draft"
const PASSWORD_KEY = "ku-ums-user-create-password"

export interface UserDraft {
  id: string
  name: string
  email: string
  phone: string
  role: string
  password: string
  profileImage: File | null
}

const isBrowser = () => typeof window !== "undefined"

export function loadUserDraft(): UserDraft | null {
  if (!isBrowser()) return null
  try {
    const raw = localStorage.getItem(USER_KEY)
    if (!raw) return null

    return JSON.parse(raw)
  } catch {
    return null
  }
}

// Throws if the browser quota is exceeded, so callers must try/catch.
export function saveUserDraft(draft: UserDraft) {
  const { password, ...rest } = draft
  localStorage.setItem(USER_KEY, JSON.stringify(rest))
  sessionStorage.setItem(PASSWORD_KEY, password)
}

/**
 * The password set in step 1, for the welcome email. The backend keeps only its hash.
 * Undefined after the tab was closed, or for another user than the draft's.
 */
export function getInitialPassword(userId: string): string | undefined {
  if (!isBrowser() || loadUserDraft()?.id !== userId) return undefined
  return sessionStorage.getItem(PASSWORD_KEY) ?? undefined
}

// The draft holds only what the form collects (no userId, no term registrations).
export function loadProfileDraft(): Partial<IStudentProfileInput> | null {
  if (!isBrowser()) return null
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    return raw ? (JSON.parse(raw) as Partial<IStudentProfileInput>) : null
  } catch {
    return null
  }
}

export function saveProfileDraft(profile: IStudentProfileInput) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
}

export function clearAllDrafts() {
  localStorage.removeItem(USER_KEY)
  localStorage.removeItem(PROFILE_KEY)
  sessionStorage.removeItem(PASSWORD_KEY)
}
