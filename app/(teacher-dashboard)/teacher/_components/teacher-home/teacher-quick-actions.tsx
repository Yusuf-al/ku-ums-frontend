"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ClipboardCheck, FileCheck, Users, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ITeacherAssignedCourse } from "@/types/teacher.types";
import CreateAssessmentDialog from "../assign-courses/create-assesment-dialog";


interface Props {
    courses: ITeacherAssignedCourse[];
    /** Called after the dialog closes, so the dashboard can refetch */
    onAssessmentChanged?: () => void;
}

const linkActions = [
    { label: "Take Attendance", icon: ClipboardCheck, href: "/teacher/attendance", color: "#00AEEF", tint: "#E5F7FD" },
    { label: "Enter Grades", icon: FileCheck, href: "/teacher/assessments", color: "#7C6CE0", tint: "#F0EDFF" },
    { label: "View Students", icon: Users, href: "/teacher/students", color: "#159D78", tint: "#E4F7EF" },
];

const tileClass =
    "flex min-h-[105px] flex-col items-start justify-between rounded-xl border border-slate-100 p-3 text-left transition hover:border-[#00AEEF]/40 hover:bg-slate-50";

export function TeacherQuickActions({ courses, onAssessmentChanged }: Props) {
    const [pickerOpen, setPickerOpen] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedId, setSelectedId] = useState("");

    const selectedCourse = courses.find((c) => c.id === selectedId);

    // Weight already used by this course's assessments
    const allocatedWeight = (selectedCourse?.assessmentComponents ?? []).reduce(
        (sum, a) => sum + Number(a.weightPercentage || 0),
        0,
    );

    const startCreate = () => {
        if (courses.length === 0) {
            toast.error("You have no assigned courses yet.");
            return;
        }
        if (courses.length === 1) {
            setSelectedId(courses[0].id);
            setDialogOpen(true);
            return;
        }
        setSelectedId("");
        setPickerOpen(true);
    };

    // Close the picker with Escape
    useEffect(() => {
        if (!pickerOpen) return;
        const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && setPickerOpen(false);
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [pickerOpen]);

    return (
        <>
            <Card className="rounded-2xl border-slate-200/80 shadow-sm">
                <CardHeader>
                    <CardTitle className="text-base text-[#17364D]">Quick Actions</CardTitle>
                    <p className="text-xs text-slate-500">Frequently used teaching tools</p>
                </CardHeader>

                <CardContent className="grid grid-cols-2 gap-3">
                    {linkActions.slice(0, 1).map(({ label, icon: Icon, href, color, tint }) => (
                        <a key={label} href={href} className={tileClass}>
                            <span className="rounded-lg p-2" style={{ color, backgroundColor: tint }}><Icon size={20} /></span>
                            <span className="text-xs font-semibold text-slate-700">{label}</span>
                        </a>
                    ))}

                    <button type="button" onClick={startCreate} className={tileClass}>
                        <span className="rounded-lg p-2" style={{ color: "#F58220", backgroundColor: "#FFF0E2" }}>
                            <FileCheck size={20} />
                        </span>
                        <span className="text-xs font-semibold text-slate-700">Create Assessment</span>
                    </button>

                    {linkActions.slice(1).map(({ label, icon: Icon, href, color, tint }) => (
                        <a key={label} href={href} className={tileClass}>
                            <span className="rounded-lg p-2" style={{ color, backgroundColor: tint }}><Icon size={20} /></span>
                            <span className="text-xs font-semibold text-slate-700">{label}</span>
                        </a>
                    ))}
                </CardContent>
            </Card>

            {/* Step 1: choose the course */}
            {pickerOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                    onMouseDown={(e) => e.target === e.currentTarget && setPickerOpen(false)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        className="w-full max-w-md overflow-hidden rounded-2xl border bg-background shadow-2xl"
                    >
                        <div className="flex items-center justify-between border-b bg-gradient-to-r from-cyan-50 to-transparent px-6 py-4">
                            <div>
                                <h2 className="text-lg font-semibold leading-tight">Create Assessment</h2>
                                <p className="text-sm text-muted-foreground">Choose the course first</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPickerOpen(false)}
                                className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                                aria-label="Close"
                            >
                                <X className="size-5" />
                            </button>
                        </div>

                        <div className="space-y-1.5 p-6">
                            <label htmlFor="assessment-course" className="text-sm font-medium">
                                Course<span className="ml-0.5 text-destructive">*</span>
                            </label>
                            <div className="relative">
                                <select
                                    id="assessment-course"
                                    value={selectedId}
                                    onChange={(e) => setSelectedId(e.target.value)}
                                    className="flex h-10 w-full appearance-none rounded-md border border-input bg-background px-3 py-2 pr-9 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                                >
                                    <option value="">Select a course</option>
                                    {courses.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.course.courseCode} — {c.course.title}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            </div>
                        </div>

                        <div className="flex flex-col-reverse gap-3 border-t bg-muted/20 px-6 py-4 sm:flex-row sm:justify-end">
                            <Button type="button" variant="outline" onClick={() => setPickerOpen(false)}>
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                isDisabled={!selectedId}
                                onClick={() => {
                                    setPickerOpen(false);
                                    setDialogOpen(true);
                                }}
                            >
                                Continue
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Step 2: the form */}
            {selectedCourse && (
                <CreateAssessmentDialog
                    open={dialogOpen}
                    onOpenChange={(open) => {
                        setDialogOpen(open);
                        if (!open) onAssessmentChanged?.();
                    }}
                    courseId={selectedCourse.id}
                    allocatedWeight={allocatedWeight}
                />
            )}
        </>
    );
}