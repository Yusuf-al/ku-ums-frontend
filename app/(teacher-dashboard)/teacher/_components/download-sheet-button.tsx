"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Download, FileSpreadsheet, FileText, Loader2 } from "lucide-react";

import { getTeacherAssignCourseDataApi } from "@/api/teacher.api";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { assignedCourseKey } from "@/hooks/courses.hook";
import { downloadSheet, fitsInPdf, type ISheet, type SheetFormat } from "@/lib/sheetDownload";
import type { AssignedCourseData } from "@/types/assesment.types";
import type { ApiResponse } from "@/types/ca.types";

interface Props {
    offeredCourseId: string;
    label: string;
    description: string;
    isDisabled: boolean;
    /** Called when a format is picked, so the sheet has the marks of that moment */
    buildSheet: (course: AssignedCourseData) => ISheet;
}

const FORMATS = [
    { format: "pdf", icon: FileText, name: "PDF", hint: "To print or share" },
    { format: "excel", icon: FileSpreadsheet, name: "Excel", hint: "To edit or calculate" },
] as const;

/** Asks for PDF or Excel, then downloads the sheet */
export default function DownloadSheetButton({
    offeredCourseId,
    label,
    description,
    isDisabled,
    buildSheet,
}: Props) {
    const queryClient = useQueryClient();
    const [open, setOpen] = useState(false);
    const [working, setWorking] = useState<SheetFormat | null>(null);

    const handleDownload = async (format: SheetFormat) => {
        setWorking(format);
        try {
            // Term and discipline; already loaded when the teacher comes from the course page
            const { data: course } = await queryClient.fetchQuery({
                queryKey: assignedCourseKey(offeredCourseId),
                queryFn: async () =>
                    (await getTeacherAssignCourseDataApi(
                        offeredCourseId
                    )) as ApiResponse<AssignedCourseData>,
                staleTime: 5 * 60_000,
            });
            const sheet = buildSheet(course);

            if (format === "pdf" && !fitsInPdf(sheet)) {
                toast.error("This sheet has letters that the PDF cannot show. Please choose Excel.");
                return;
            }
            await downloadSheet(sheet, format);
            setOpen(false);
        } catch (error) {
            console.error("Download sheet error:", error);
            toast.error("The file could not be created. Please try again.");
        } finally {
            setWorking(null);
        }
    };

    return (
        <>
            <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(true)}
                isDisabled={isDisabled}
            >
                <Download />
                {label}
            </Button>

            <Dialog
                isOpen={open}
                onOpenChange={(next) => {
                    if (!working) setOpen(next);
                }}
            >
                <DialogHeader>
                    <DialogTitle>Choose a file format</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>

                <div className="grid gap-3 sm:grid-cols-2">
                    {FORMATS.map(({ format, icon: Icon, name, hint }) => (
                        <button
                            key={format}
                            type="button"
                            disabled={working !== null}
                            onClick={() => void handleDownload(format)}
                            className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-card p-4 text-left transition-colors outline-none hover:border-primary hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:cursor-default disabled:opacity-50"
                        >
                            <span className="rounded-lg bg-secondary p-2.5 text-primary">
                                {working === format ? (
                                    <Loader2 className="size-5 animate-spin" />
                                ) : (
                                    <Icon className="size-5" />
                                )}
                            </span>
                            <span>
                                <span className="block font-bold text-foreground">{name}</span>
                                <span className="block text-xs text-muted-foreground">{hint}</span>
                            </span>
                        </button>
                    ))}
                </div>
            </Dialog>
        </>
    );
}
