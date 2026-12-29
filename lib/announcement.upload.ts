// Keep in sync with backend/src/modules/announcement/announcement.upload.ts
const MAX_FILE_SIZE = 4 * 1024 * 1024
export const MAX_DOCUMENTS = 10

type FileKind = "document" | "image"

const MIME_TYPES: Record<FileKind, Record<string, string>> = {
  document: {
    pdf: "application/pdf",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  },
  image: {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
  },
}

/** Values for <input accept> */
export const PDF_ACCEPT = ".pdf"
export const WORD_ACCEPT = ".doc,.docx"
export const IMAGE_ACCEPT = ".png,.jpg,.jpeg,.webp"

/** Error message, or null when the file can be uploaded */
export function getFileError(file: File, kind: FileKind) {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? ""
  const mimeType = MIME_TYPES[kind][extension]

  if (!mimeType) {
    return kind === "document"
      ? `"${file.name}" is not a PDF, DOC or DOCX file.`
      : `"${file.name}" is not a PNG, JPG or WebP image.`
  }
  // Some computers don't know the type; the backend checks the content anyway
  if (file.type && file.type.toLowerCase() !== mimeType) {
    return `"${file.name}" does not look like a valid .${extension} file.`
  }
  if (!file.size) return `"${file.name}" is empty.`
  if (file.size > MAX_FILE_SIZE) {
    return `"${file.name}" is too large. The maximum is 4 MB.`
  }
  return null
}
