"use client";

import type { ReactNode } from "react";
import { Loader2, X, AlertCircle } from "lucide-react";
import {
    Dialog as AriaDialog,
    Heading,
    Modal,
    ModalOverlay,
} from "react-aria-components";

interface ConfirmSubmitDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void | Promise<void>;
    title?: string;
    description?: string;
    confirmText?: string;
    isLoading?: boolean;
    confirmDisabled?: boolean;
    /** Extra content below the description, e.g. a form field */
    children?: ReactNode;
}

export default function ConfirmSubmitDialog({
    open,
    onOpenChange,
    onConfirm,
    title = "Confirm submission",
    description = "Are you sure you want to submit this information?",
    confirmText = "Confirm",
    isLoading = false,
    confirmDisabled = false,
    children,
}: ConfirmSubmitDialogProps) {
    const handleConfirm = async () => {
        if (isLoading) return;
        await onConfirm();
    };

    return (
        <ModalOverlay
            isOpen={open}
            onOpenChange={(next) => {
                if (!next && isLoading) return;
                onOpenChange(next);
            }}
            isDismissable={!isLoading}
            isKeyboardDismissDisabled={isLoading}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
        >
            <Modal className="w-full max-w-md outline-none">
                <AriaDialog
                    role="alertdialog"
                    className="rounded-xl border bg-background p-6 text-foreground shadow-2xl outline-none"
                >
                    <div className="flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                            <AlertCircle className="size-5" />
                        </div>

                        <div className="min-w-0 flex-1">
                            <Heading slot="title" className="text-lg font-semibold">
                                {title}
                            </Heading>
                            <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                {description}
                            </p>
                        </div>

                        <button
                            type="button"
                            aria-label="Close dialog"
                            disabled={isLoading}
                            onClick={() => onOpenChange(false)}
                            className="rounded-md p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <X className="size-4" />
                        </button>
                    </div>

                    {children && <div className="mt-4">{children}</div>}

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            disabled={isLoading}
                            onClick={() => onOpenChange(false)}
                            className="rounded-md border px-4 py-2 text-sm font-medium transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            disabled={isLoading || confirmDisabled}
                            onClick={() => void handleConfirm()}
                            className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isLoading && <Loader2 className="size-4 animate-spin" />}
                            {isLoading ? "Submitting..." : confirmText}
                        </button>
                    </div>
                </AriaDialog>
            </Modal>
        </ModalOverlay>
    );
}