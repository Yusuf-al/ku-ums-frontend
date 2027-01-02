import { apiBase } from "@/lib/env"
import type { ChatMessage } from "@/types/chat.types"

type Attachment = Pick<
  ChatMessage,
  "id" | "fileUrl" | "fileName" | "fileResourceType"
>

/**
 * Saves a shared file under its own name. Photos and videos are public on Cloudinary. It refuses
 * public links to documents, so those come through the backend, which checks the membership.
 */
export async function saveChatFile(file: Attachment) {
  const isMedia =
    file.fileResourceType === "image" || file.fileResourceType === "video"
  const res =
    isMedia && file.fileUrl
      ? await fetch(file.fileUrl)
      : await fetch(`${apiBase()}/chat/messages/${file.id}/download`, {
          credentials: "include",
        })

  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(body?.message ?? `Download failed (${res.status})`)
  }

  const blobUrl = URL.createObjectURL(await res.blob())
  const a = document.createElement("a")
  a.href = blobUrl
  a.download = file.fileName ?? "file"
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000)
}

/** A small square picture for the grid. For a video, its first frame. */
export function chatThumbnail(url: string, isVideo: boolean) {
  const size = "c_fill,w_320,h_320,q_auto"
  return isVideo
    ? url
        .replace("/video/upload/", `/video/upload/so_0,${size}/`)
        .replace(/\.[a-z0-9]+$/i, ".jpg")
    : url.replace("/image/upload/", `/image/upload/${size}/`)
}
