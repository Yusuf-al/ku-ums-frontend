"use client";

import type { ReactNode } from "react";
import { Loader2, X, AlertCircle } from "lucide-react";
import {
    Dialog as AriaDialog,
    Heading,
    Modal,
    ModalOverlay,
} from "react-aria-components";
import { Button } from "@/components/ui/button";

interface ConfirmSubmitDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void | Promise<void>;
    title?: string;
    description?: string;
    confirmText?: string;
    /** Shown on the confirm button while it is working */
    loadingText?: string;
    cancelText?: string;
    /** Red confirm button, for something that cannot be undone */
    destructive?: boolean;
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
    loadingText = "Submitting...",
    cancelText = "Cancel",
    destructive = false,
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

                        <Button variant="ghost" size="icon-sm"
                            type="button"
                            aria-label="Close dialog"
                            isDisabled={isLoading}
                            onClick={() => onOpenChange(false)}
                        >
                            <X />
                        </Button>
                    </div>

                    {children && <div className="mt-4">{children}</div>}

                    <div className="mt-6 flex justify-end gap-3">
                        <Button variant="outline"
                            type="button"
                            isDisabled={isLoading}
                            onClick={() => onOpenChange(false)}
                        >
                            {cancelText}
                        </Button>

                        <Button
                            type="button"
                            variant={destructive ? "destructive" : "default"}
                            isDisabled={isLoading || confirmDisabled}
                            onClick={() => void handleConfirm()}
                        >
                            {isLoading && <Loader2 className="animate-spin" />}
                            {isLoading ? loadingText : confirmText}
                        </Button>
                    </div>
                </AriaDialog>
            </Modal>
        </ModalOverlay>
    );
}