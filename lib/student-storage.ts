/**
 * Helpers for persisting the "Create User" step in localStorage.
 *
 * Usage elsewhere (e.g. a later wizard step):
 *   import { loadUserData } from "@/lib/student-storage";
 *   const user = loadUserData(); // -> SavedUserData | null
 */

export const USER_STORAGE_KEY = "student-create:user-data"

/**
 * Passwords are sensitive: anything in localStorage can be read by any script
 * running on the page. Keep this `false` unless you really need it, and send the
 * password to your API when the user is created instead.
 */
export const PERSIST_PASSWORD = false

export type SavedUserData = {
  name: string
  email: string
  phone: string
  role: string
  password?: string
  /** Resized JPEG data URL (not the original file - that would exceed the storage quota) */
  profileImage: string | null
  /** ISO timestamp of the last save */
  savedAt: string
  /** true once the step was submitted successfully, false while it is still a draft */
  completed: boolean
}

type SaveInput = {
  values: {
    name: string
    email: string
    phone: string
    password?: string
    role: string
  }
  profileImage: string | null
  completed?: boolean
}

const isBrowser = () => typeof window !== "undefined"

/** Returns the saved timestamp, or null if saving failed (quota, private mode...) */
export function saveUserData({
  values,
  profileImage,
  completed = false,
}: SaveInput): string | null {
  if (!isBrowser()) return null

  const savedAt = new Date().toISOString()
  const payload: SavedUserData = {
    name: values.name,
    email: values.email,
    phone: values.phone,
    role: values.role,
    profileImage,
    savedAt,
    completed,
    ...(PERSIST_PASSWORD ? { password: values.password } : {}),
  }

  try {
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(payload))
    return savedAt
  } catch {
    return null
  }
}

export function loadUserData(): SavedUserData | null {
  if (!isBrowser()) return null

  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY)
    if (!raw) return null

    const parsed = JSON.parse(raw) as Partial<SavedUserData>
    if (!parsed || typeof parsed !== "object") return null

    return {
      name: parsed.name ?? "",
      email: parsed.email ?? "",
      phone: parsed.phone ?? "",
      role: parsed.role ?? "STUDENT",
      password: parsed.password,
      profileImage: parsed.profileImage ?? null,
      savedAt: parsed.savedAt ?? new Date().toISOString(),
      completed: Boolean(parsed.completed),
    }
  } catch {
    return null
  }
}

export function clearUserData() {
  if (!isBrowser()) return
  try {
    window.localStorage.removeItem(USER_STORAGE_KEY)
  } catch {
    // ignore
  }
}

/**
 * Downscales an image to a small JPEG data URL so it fits comfortably in localStorage
 * (a raw 5 MB photo as base64 would blow the ~5 MB quota on its own).
 */
export function fileToThumbnail(
  file: File,
  maxSize = 320,
  quality = 0.85
): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()

    img.onload = () => {
      URL.revokeObjectURL(url)

      const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
      const width = Math.round(img.width * scale)
      const height = Math.round(img.height * scale)

      const canvas = document.createElement("canvas")
      canvas.width = width
      canvas.height = height

      const ctx = canvas.getContext("2d")
      if (!ctx) {
        reject(new Error("Canvas is not supported"))
        return
      }

      ctx.fillStyle = "#ffffff" // flatten transparent PNG/WEBP onto white
      ctx.fillRect(0, 0, width, height)
      ctx.drawImage(img, 0, 0, width, height)

      resolve(canvas.toDataURL("image/jpeg", quality))
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error("Could not read the image"))
    }

    img.src = url
  })
}
