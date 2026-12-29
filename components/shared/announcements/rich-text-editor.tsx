"use client";

import { useState } from "react";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import TextAlign from "@tiptap/extension-text-align";
import { Color, TextStyle } from "@tiptap/extension-text-style";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { toast } from "sonner";

import { useUploadAnnouncementFile } from "@/hooks/announcement.hook";
import { getFileError } from "@/lib/announcement.upload";
import { getApiError } from "@/lib/profile.utils";
import type { IUploadedAttachment } from "@/types/announcement.types";
import RichTextToolbar from "./rich-text-toolbar";

// The backend accepts exactly what these can produce (announcement.content.ts)
const extensions = [
    StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, defaultProtocol: "https" },
    }),
    TextAlign.configure({ types: ["heading", "paragraph"] }),
    TextStyle,
    Color,
    TableKit,
    Image,
    Placeholder.configure({ placeholder: "Text body" }),
];

/** Images copied from other sites stay behind; ours are uploaded with a button */
const dropForeignImages = (html: string) =>
    html.replace(/<img\b[^>]*>/gi, (tag) => (tag.includes('src="https://res.cloudinary.com/') ? tag : ""));

interface Props {
    initialContent: string;
    onChange: (html: string) => void;
    onDocument: (document: IUploadedAttachment) => void;
    /** How many more documents can be attached */
    documentsLeft: number;
    onUploadingChange: (isUploading: boolean) => void;
}

export default function RichTextEditor({
    initialContent,
    onChange,
    onDocument,
    documentsLeft,
    onUploadingChange,
}: Props) {
    /** The HTML while it is edited by hand, null = normal view */
    const [code, setCode] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const { mutateAsync: upload } = useUploadAnnouncementFile();

    const editor = useEditor({
        extensions,
        content: initialContent,
        immediatelyRender: false, // Next.js renders on the server first
        editorProps: {
            attributes: {
                class: "rich-text min-h-56 px-4 py-3",
                role: "textbox",
                "aria-multiline": "true",
                "aria-label": "Text block content",
            },
            transformPastedHTML: dropForeignImages,
        },
        onUpdate: ({ editor: current }) => onChange(current.isEmpty ? "" : current.getHTML()),
    });

    if (!editor) return <div className="h-80 animate-pulse rounded-lg border bg-card" />;

    const uploadAll = async (
        files: File[],
        kind: "document" | "image",
        onUploaded: (file: IUploadedAttachment) => void,
    ) => {
        setIsUploading(true);
        onUploadingChange(true);

        for (const file of files) {
            const problem = getFileError(file, kind);
            if (problem) {
                toast.error(problem);
                continue;
            }
            try {
                onUploaded((await upload(file)).data);
            } catch (error) {
                toast.error(getApiError(error, `"${file.name}" could not be uploaded.`));
            }
        }

        setIsUploading(false);
        onUploadingChange(false);
    };

    const handleFiles = (files: File[]) => {
        if (files.length > documentsLeft) {
            toast.error(`Only ${documentsLeft} more files can be attached.`);
            return;
        }
        void uploadAll(files, "document", onDocument);
    };

    const handleImages = (files: File[]) =>
        void uploadAll(files, "image", ({ fileUrl, fileName }) => {
            editor.chain().focus().setImage({ src: fileUrl, alt: fileName }).run();
        });

    const toggleCodeView = () => {
        if (code === null) {
            setCode(editor.isEmpty ? "" : editor.getHTML());
            return;
        }
        // The editor keeps only what it knows, so nothing in here can run
        editor.commands.setContent(code, { emitUpdate: true });
        setCode(null);
    };

    return (
        <div className="overflow-hidden rounded-lg border border-input bg-card focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25">
            <RichTextToolbar
                editor={editor}
                isCodeView={code !== null}
                onToggleCodeView={toggleCodeView}
                isUploading={isUploading}
                onFiles={handleFiles}
                onImages={handleImages}
            />
            {code === null ? (
                <EditorContent editor={editor} className="max-h-[45dvh] overflow-y-auto" />
            ) : (
                <textarea
                    aria-label="HTML of the text block"
                    spellCheck={false}
                    value={code}
                    onChange={(event) => {
                        setCode(event.target.value);
                        onChange(event.target.value);
                    }}
                    className="block h-56 w-full resize-y bg-card px-4 py-3 font-mono text-xs leading-6 outline-none"
                />
            )}
        </div>
    );
}
