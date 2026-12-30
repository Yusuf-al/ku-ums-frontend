"use client";

import { useState } from "react";
import { Download, File, FileArchive, FileSpreadsheet, FileText, ImageOff } from "lucide-react";

import type { ChatMessage } from "@/types/chat.types";
import { formatFileSize } from "@/lib/chat.upload";
import { apiBase } from "@/lib/env";

type AttachmentFields = Pick<
  ChatMessage,
  "id" | "fileUrl" | "fileName" | "fileMimeType" | "fileSize" | "fileResourceType"
>;

function iconFor(name: string) {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "zip") return FileArchive;
  if (ext === "xls" || ext === "xlsx") return FileSpreadsheet;
  if (ext === "pdf" || ext === "doc" || ext === "docx") return FileText;
  return File;
}

/**
 * Documents are downloaded through the backend (it fetches them from Cloudinary with
 * signed API access), so Cloudinary's public-delivery block does not apply.
 */
async function saveFile(messageId: string, name: string, onError: (msg: string) => void) {
  try {
    const res = await fetch(`${apiBase()}/chat/messages/${messageId}/download`, {
      credentials: "include",
    });
    if (!res.ok) {
      let msg = `Download failed (${res.status})`;
      try {
        msg = (await res.json())?.message ?? msg;
      } catch {
        /* not JSON */
      }
      throw new Error(msg);
    }
    const blobUrl = URL.createObjectURL(await res.blob());
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  } catch (err) {
    onError(err instanceof Error ? err.message : "Download failed");
  }
}

export function MessageAttachment({ message, mine }: { message: AttachmentFields; mine: boolean }) {
  const [broken, setBroken] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [dlError, setDlError] = useState<string | null>(null);
  const { id, fileUrl, fileName, fileResourceType, fileSize } = message;
  if (!fileUrl) return null;
  const name = fileName ?? "file";

  if (fileResourceType === "image") {
    return broken ? (
      <div className="flex h-24 w-48 items-center justify-center gap-2 rounded-xl bg-muted text-xs text-muted-foreground/70">
        <ImageOff size={16} /> Image unavailable
      </div>
    ) : (
      <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={fileUrl}
          alt={name}
          loading="lazy"
          onError={() => setBroken(true)}
          className="max-h-72 w-full max-w-[18rem] rounded-xl object-cover"
        />
      </a>
    );
  }

  if (fileResourceType === "video") {
    return (
      <video
        src={fileUrl}
        controls
        preload="metadata"
        playsInline
        className="max-h-72 w-full max-w-[18rem] rounded-xl bg-black"
      />
    );
  }

  const Icon = iconFor(name);
  return (
    <div className="w-full min-w-[12rem] max-w-[18rem]">
      <button
        type="button"
        disabled={downloading}
        onClick={async () => {
          setDownloading(true);
          setDlError(null);
          await saveFile(id, name, setDlError);
          setDownloading(false);
        }}
        className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition disabled:opacity-70 ${mine
          ? "border-white/30 bg-white/15 hover:bg-white/25"
          : "border-border bg-secondary hover:bg-secondary"
          }`}
      >
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${mine ? "bg-white/20 text-white" : "bg-card text-primary"
            }`}
        >
          <Icon size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{name}</span>
          <span className={`block text-xs ${mine ? "text-white/75" : "text-muted-foreground"}`}>
            {downloading ? "Downloading…" : fileSize ? formatFileSize(fileSize) : "Document"}
          </span>
        </span>
        <Download size={16} className={mine ? "text-white/80" : "text-primary"} />
      </button>
      {dlError && (
        <p role="alert" className={`mt-1 px-1 text-xs ${mine ? "text-white" : "text-red-600"}`}>
          {dlError}
        </p>
      )}
    </div>
  );
}
