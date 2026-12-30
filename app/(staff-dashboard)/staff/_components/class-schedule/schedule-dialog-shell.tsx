"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { Dialog, Heading, Modal, ModalOverlay } from "react-aria-components";

import { Button } from "@/components/ui/button";

interface ScheduleDialogShellProps {
    icon: ReactNode;
    title: string;
    description: string;
    isSaving: boolean;
    onClose: () => void;
    children: ReactNode;
    footer: ReactNode;
}

/** Header and footer stay visible while the form scrolls */
export function ScheduleDialogShell({
    icon,
    title,
    description,
    isSaving,
    onClose,
    children,
    footer,
}: ScheduleDialogShellProps) {
    return (
        <ModalOverlay
            isOpen
            onOpenChange={(open) => !open && !isSaving && onClose()}
            isKeyboardDismissDisabled={isSaving}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
            <Modal className="w-full max-w-3xl outline-none">
                <Dialog className="flex max-h-[90vh] flex-col overflow-hidden rounded-2xl bg-card shadow-2xl outline-none">
                    <div className="flex items-center justify-between gap-3 border-b px-6 py-5">
                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                                {icon}
                            </div>
                            <div>
                                <Heading
                                    slot="title"
                                    className="font-semibold text-foreground"
                                >
                                    {title}
                                </Heading>
                                <p className="text-xs text-muted-foreground">
                                    {description}
                                </p>
                            </div>
                        </div>

                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Close"
                            onClick={onClose}
                            isDisabled={isSaving}
                        >
                            <X />
                        </Button>
                    </div>

                    <div className="flex-1 space-y-6 overflow-y-auto p-6">
                        {children}
                    </div>

                    <div className="space-y-3 border-t px-6 py-4">{footer}</div>
                </Dialog>
            </Modal>
        </ModalOverlay>
    );
}

export function ScheduleError({ children }: { children: ReactNode }) {
    return (
        <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
            {children}
        </p>
    );
}
