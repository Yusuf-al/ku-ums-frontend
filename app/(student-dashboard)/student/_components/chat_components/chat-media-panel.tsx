"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FolderOpen,
  ImageOff,
  Loader2,
  Play,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useChatFiles } from "@/hooks/chat.hooks";
import { chatThumbnail, saveChatFile } from "@/lib/chat.files";
import { formatFileSize } from "@/lib/chat.upload";
import { formatDateTime } from "@/lib/formateDate";
import type { ChatFile, ChatFileKind, ChatGroup } from "@/types/chat.types";
import { ChatFileIcon } from "./chat-file-icon";
import { ChatModal } from "./chat-modal";

const sentText = (file: ChatFile) =>
  `${file.sender.user.name} · ${formatDateTime(file.createdAt)}`;

function useSaveFile() {
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = async (file: ChatFile) => {
    setSavingId(file.id);
    setError(null);
    try {
      await saveChatFile(file);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed");
    } finally {
      setSavingId(null);
    }
  };

  return { savingId, error, save };
}

function MediaTile({ file, onOpen }: { file: ChatFile; onOpen: () => void }) {
  const [broken, setBroken] = useState(false);
  const isVideo = file.fileResourceType === "video";

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open ${isVideo ? "video" : "photo"} ${file.fileName ?? ""}`}
      title={sentText(file)}
      className="relative aspect-square overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {broken ? (
        <ImageOff size={20} className="absolute inset-0 m-auto text-muted-foreground" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={chatThumbnail(file.fileUrl, isVideo)}
          alt=""
          loading="lazy"
          onError={() => setBroken(true)}
          className="h-full w-full object-cover transition hover:scale-105"
        />
      )}
      {isVideo && (
        <span className="absolute inset-0 m-auto flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white">
          <Play size={18} fill="currentColor" />
        </span>
      )}
    </button>
  );
}

function DocumentRow({
  file,
  saving,
  onSave,
}: {
  file: ChatFile;
  saving: boolean;
  onSave: () => void;
}) {
  const name = file.fileName ?? "file";

  return (
    <li className="flex items-center gap-3 py-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
        <ChatFileIcon name={name} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground" title={name}>
          {name}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {file.fileSize ? `${formatFileSize(file.fileSize)} · ` : ""}
          {sentText(file)}
        </p>
      </div>
      <Button
        variant="outline"
        size="icon-sm"
        aria-label={`Download ${name}`}
        isDisabled={saving}
        onClick={onSave}
      >
        {saving ? <Loader2 className="animate-spin" /> : <Download />}
      </Button>
    </li>
  );
}

/** One photo or video in full size, over the panel. Arrow keys go to the next one. */
function MediaViewer({
  files,
  index,
  onChange,
  onClose,
}: {
  files: ChatFile[];
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
}) {
  const { savingId, error, save } = useSaveFile();
  const file = files[index]!;
  const isVideo = file.fileResourceType === "video";

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" && index > 0) onChange(index - 1);
      if (event.key === "ArrowRight" && index < files.length - 1) onChange(index + 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [index, files.length, onChange]);

  const iconButton =
    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/15 disabled:opacity-30";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={file.fileName ?? "Shared file"}
      className="fixed inset-0 z-[70] flex flex-col bg-black/95 text-white"
    >
      <div className="flex items-center gap-2 px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{file.fileName ?? "file"}</p>
          <p className="truncate text-xs text-white/70">{sentText(file)}</p>
        </div>
        <button type="button" aria-label="Download" disabled={savingId !== null} onClick={() => void save(file)} className={iconButton}>
          {savingId ? <Loader2 size={20} className="animate-spin" /> : <Download size={20} />}
        </button>
        <button type="button" aria-label="Close" autoFocus onClick={onClose} className={iconButton}>
          <X size={20} />
        </button>
      </div>

      {error && (
        <p role="alert" className="px-4 pb-2 text-xs text-red-300">
          {error}
        </p>
      )}

      <div className="flex min-h-0 flex-1 items-center gap-1 px-2 pb-4">
        <button type="button" aria-label="Previous" disabled={index === 0} onClick={() => onChange(index - 1)} className={iconButton}>
          <ChevronLeft size={24} />
        </button>
        <div className="flex h-full min-w-0 flex-1 items-center justify-center">
          {isVideo ? (
            <video key={file.id} src={file.fileUrl} controls autoPlay playsInline className="max-h-full max-w-full" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={file.id} src={file.fileUrl} alt={file.fileName ?? ""} className="max-h-full max-w-full object-contain" />
          )}
        </div>
        <button type="button" aria-label="Next" disabled={index === files.length - 1} onClick={() => onChange(index + 1)} className={iconButton}>
          <ChevronRight size={24} />
        </button>
      </div>
    </div>
  );
}

function FileList({
  groupId,
  kind,
  onOpen,
}: {
  groupId: string;
  kind: ChatFileKind;
  onOpen?: (files: ChatFile[], index: number) => void;
}) {
  const query = useChatFiles(groupId, kind);
  const { savingId, error, save } = useSaveFile();
  const files = query.data?.pages.flatMap((page) => page.files) ?? [];

  if (query.isPending) {
    return (
      <div className="flex justify-center py-16 text-muted-foreground" role="status" aria-label="Loading">
        <Loader2 className="animate-spin" />
      </div>
    );
  }
  if (query.isError && files.length === 0) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-12 text-center text-sm text-muted-foreground">
        {query.error.message}
        <Button variant="outline" size="sm" onClick={() => void query.refetch()}>
          Try again
        </Button>
      </div>
    );
  }
  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-16 text-center text-sm text-muted-foreground">
        <FolderOpen size={28} />
        {kind === "media" ? "No photos or videos yet" : "No documents yet"}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
      {kind === "media" ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {files.map((file, index) => (
            <MediaTile key={file.id} file={file} onOpen={() => onOpen?.(files, index)} />
          ))}
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {files.map((file) => (
            <DocumentRow key={file.id} file={file} saving={savingId === file.id} onSave={() => void save(file)} />
          ))}
        </ul>
      )}
      {query.hasNextPage && (
        <div className="flex justify-center">
          <Button variant="outline" size="sm" isDisabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
            {query.isFetchingNextPage ? "Loading…" : "Show more"}
          </Button>
        </div>
      )}
    </div>
  );
}

/** Everything that was shared in this chat, newest first. */
export function ChatMediaPanel({ open, onClose, group }: { open: boolean; onClose: () => void; group: ChatGroup }) {
  const [viewer, setViewer] = useState<{ files: ChatFile[]; index: number } | null>(null);

  return (
    <>
      <ChatModal
        open={open}
        // Escape closes the photo first, then the panel
        onClose={() => (viewer ? setViewer(null) : onClose())}
        title="Media and files"
        subtitle={group.name}
        widthClass="sm:max-w-2xl"
      >
        <Tabs className="flex-col gap-4 px-5 py-4">
          <TabsList className="w-full">
            <TabsTrigger id="media">Photos and videos</TabsTrigger>
            <TabsTrigger id="document">Documents</TabsTrigger>
          </TabsList>
          <TabsContent id="media" className="min-h-72">
            <FileList groupId={group.id} kind="media" onOpen={(files, index) => setViewer({ files, index })} />
          </TabsContent>
          <TabsContent id="document" className="min-h-72">
            <FileList groupId={group.id} kind="document" />
          </TabsContent>
        </Tabs>
      </ChatModal>

      {open && viewer && (
        <MediaViewer
          files={viewer.files}
          index={viewer.index}
          onChange={(index) => setViewer({ ...viewer, index })}
          onClose={() => setViewer(null)}
        />
      )}
    </>
  );
}
