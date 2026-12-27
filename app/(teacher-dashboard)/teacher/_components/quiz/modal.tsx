"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    maxWidth?: string; // tailwind class, e.g. "max-w-xl"
    busy?: boolean; // blocks closing while a request is running
}

export default function Modal({
    open,
    onClose,
    title,
    description,
    children,
    footer,
    maxWidth = "max-w-xl",
    busy = false,
}: Props) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !busy) onClose();
        };
        document.addEventListener("keydown", onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = prev;
        };
    }, [open, busy, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget && !busy) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className={`flex max-h-[90vh] w-full ${maxWidth} flex-col rounded-xl border border-border bg-card shadow-sm`}
            >
                <div className="flex items-start justify-between gap-3 border-b border-border p-5">
                    <div>
                        <h2 className="text-lg font-bold text-foreground">{title}</h2>
                        {description && (
                            <p className="text-sm text-muted-foreground">{description}</p>
                        )}
                    </div>
                    <Button variant="ghost" size="icon-sm"
                        type="button"
                        onClick={onClose}
                        isDisabled={busy}
                        aria-label="Close"
                    >
                        <X />
                    </Button>
                </div>

                <div className="flex-1 overflow-y-auto p-5">{children}</div>

                {footer && (
                    <div className="flex justify-end gap-2 border-t border-border p-4">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}