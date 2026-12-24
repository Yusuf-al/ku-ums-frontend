import type { ChatAttachment } from "@/types/chat.types"

export const MAX_CHAT_FILE_SIZE = 15 * 1024 * 1024 // 15 MB (must match the backend)

export type ChatResourceType = "image" | "video" | "raw"

const RULES: Record<
  string,
  { resourceType: ChatResourceType; mimes: string[] }
> = {
  png: { resourceType: "image", mimes: ["image/png"] },
  jpg: { resourceType: "image", mimes: ["image/jpeg"] },
  jpeg: { resourceType: "image", mimes: ["image/jpeg"] },
  webp: { resourceType: "image", mimes: ["image/webp"] },
  mp4: { resourceType: "video", mimes: ["video/mp4"] },
  mov: { resourceType: "video", mimes: ["video/quicktime"] },
  webm: { resourceType: "video", mimes: ["video/webm"] },
  pdf: { resourceType: "raw", mimes: ["application/pdf"] },
  doc: { resourceType: "raw", mimes: ["application/msword"] },
  docx: {
    resourceType: "raw",
    mimes: [
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
  },
  xls: { resourceType: "raw", mimes: ["application/vnd.ms-excel"] },
  xlsx: {
    resourceType: "raw",
    mimes: [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ],
  },
  zip: {
    resourceType: "raw",
    mimes: [
      "application/zip",
      "application/x-zip-compressed",
      "multipart/x-zip",
    ],
  },
}

/** Value for <input accept>. */
export const CHAT_FILE_ACCEPT = Object.keys(RULES)
  .map((ext) => `.${ext}`)
  .join(",")

export const CHAT_FILE_HINT =
  "Images (PNG, JPG, WebP), videos (MP4, WebM, MOV), PDF, DOC/DOCX, XLS/XLSX, ZIP — up to 15 MB"

const extOf = (name: string) => {
  const i = name.lastIndexOf(".")
  return i === -1 ? "" : name.slice(i + 1).toLowerCase()
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** Returns an error message, or null when the file is acceptable. */
export function validateChatFile(file: File): string | null {
  const rule = RULES[extOf(file.name)]
  if (!rule) return `"${file.name}" is not a supported file type.`
  // Some browsers leave type empty (e.g. .mov, .zip on Windows) – only reject a clear mismatch.
  if (file.type && !rule.mimes.includes(file.type.toLowerCase())) {
    return `"${file.name}" does not look like a valid .${extOf(file.name)} file.`
  }
  if (file.size === 0) return `"${file.name}" is empty.`
  if (file.size > MAX_CHAT_FILE_SIZE) {
    return `"${file.name}" is ${formatFileSize(file.size)}. Maximum size is 15 MB.`
  }
  return null
}

export function getResourceType(file: File): ChatResourceType {
  return RULES[extOf(file.name)]?.resourceType ?? "raw"
}

export function apiBase(): string {
  return (
    process.env.NEXT_PUBLIC_BASE_API ?? "http://localhost:4040/api/v1"
  ).replace(/\/$/, "")
}

export interface UploadHandle {
  promise: Promise<ChatAttachment>
  cancel: () => void
}

/** multipart upload with progress. Cookies are sent (same auth as the rest of the chat). */
export function uploadChatAttachment(
  groupId: string,
  file: File,
  onProgress: (percent: number) => void
): UploadHandle {
  const xhr = new XMLHttpRequest()

  const promise = new Promise<ChatAttachment>((resolve, reject) => {
    xhr.open("POST", `${apiBase()}/chat/groups/${groupId}/attachments`)
    xhr.withCredentials = true // do NOT set Content-Type: the browser adds the multipart boundary

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onerror = () => reject(new Error("Network error while uploading"))
    xhr.onabort = () =>
      reject(new DOMException("Upload cancelled", "AbortError"))
    xhr.onload = () => {
      let body: {
        success?: boolean
        message?: string
        data?: ChatAttachment
      } | null = null
      try {
        body = JSON.parse(xhr.responseText)
      } catch {
        /* non-JSON error (e.g. proxy 413) */
      }
      if (xhr.status >= 200 && xhr.status < 300 && body?.data)
        return resolve(body.data)
      if (xhr.status === 413)
        return reject(new Error("File is too large. Maximum size is 15 MB"))
      reject(new Error(body?.message ?? `Upload failed (${xhr.status})`))
    }

    const form = new FormData()
    form.append("file", file)
    xhr.send(form)
  })

  return { promise, cancel: () => xhr.abort() }
}
