"use client";

import { useMemo, useState } from "react";
import {
    ClipboardList,
    FileCheck2,
    GraduationCap,
} from "lucide-react";



import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTeacherAssessmentsData } from "@/hooks/ca.hook";
import { ITeacherAssessment } from "@/types/assesment.types";
import AssessmentList from "../../_components/course-assessment/assessment-list";
import SectionFilter from "../../_components/course-assessment/section-filter";
import { matchesSectionFilter, type SectionFilterValue } from "@/lib/assesment.utils";



export default function TeacherAssessmentsPage() {
    const {
        data,
        isPending,
        isError,
        refetch,
    } = useTeacherAssessmentsData();

    const assessments: ITeacherAssessment[] = data?.data ?? [];
    const [sectionFilter, setSectionFilter] = useState<SectionFilterValue>("ALL");

    const stats = useMemo(() => {
        return {
            total: assessments.length,
            inProgress: assessments.filter(
                (item) => item.status === "IN_PROGRESS",
            ).length,
            completed: assessments.filter(
                (item) => item.status === "COMPLETED",
            ).length,
        };
    }, [assessments]);

    // Loading state
    if (isPending) {
        return (
            <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8 xl:p-10">
                {/* Header skeleton */}
                <div className="h-44 animate-pulse rounded-2xl bg-slate-100" />

                {/* Statistics skeleton */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <div
                            key={index}
                            className="h-28 animate-pulse rounded-2xl bg-slate-100"
                        />
                    ))}
                </div>

                {/* Card skeleton */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, index) => (
                        <div
                            key={index}
                            className="h-80 animate-pulse rounded-2xl bg-slate-100"
                        />
                    ))}
                </div>
            </div>
        );
    }

    // Error state
    if (isError) {
        return (
            <div className="w-full p-4 sm:p-6 lg:p-8 xl:p-10">
                <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                    <h2 className="text-xl font-semibold text-red-700">
                        Failed to load assessments
                    </h2>

                    <p className="mt-2 max-w-md text-sm text-red-600">
                        Something went wrong while retrieving your assessment data.
                        Please try again.
                    </p>

                    <Button
                        onClick={() => refetch()}
                        className="mt-5 bg-red-600 text-white hover:bg-red-700"
                    >
                        Try Again
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8 xl:p-10">
            {/* ================= PAGE HEADER ================= */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#007FAE] to-[#00AEEF] p-6 text-white shadow-sm sm:p-8">
                {/* Decorative circles */}
                <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-white/10" />
                <div className="pointer-events-none absolute -bottom-16 right-32 size-52 rounded-full bg-white/10" />

                <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-white/15">
                            <ClipboardList className="size-6" />
                        </div>

                        <h1 className="text-2xl font-bold sm:text-3xl">
                            My Assessments
                        </h1>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-white/80 sm:text-base">
                            Manage, review and access assessments across your
                            assigned courses.
                        </p>
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                        <ClipboardList className="size-8 text-white" />

                        <div>
                            <p className="text-sm text-white/80">
                                Total Assessments
                            </p>

                            <p className="text-2xl font-bold">
                                {stats.total}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* ================= STATISTICS ================= */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* Total */}
                <Card className="border-slate-200 shadow-sm transition-shadow hover:shadow-md">
                    <CardContent className="flex items-center gap-4 p-5 sm:p-6">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#00AEEF]/10 text-[#00AEEF]">
                            <ClipboardList className="size-6" />
                        </div>

                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Total Assessments
                            </p>

                            <p className="text-2xl font-bold text-slate-800">
                                {stats.total}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* In Progress */}
                <Card className="border-slate-200 shadow-sm transition-shadow hover:shadow-md">
                    <CardContent className="flex items-center gap-4 p-5 sm:p-6">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                            <GraduationCap className="size-6" />
                        </div>

                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                In Progress
                            </p>

                            <p className="text-2xl font-bold text-slate-800">
                                {stats.inProgress}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Completed */}
                <Card className="border-slate-200 shadow-sm transition-shadow hover:shadow-md">
                    <CardContent className="flex items-center gap-4 p-5 sm:p-6">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            <FileCheck2 className="size-6" />
                        </div>

                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Completed
                            </p>

                            <p className="text-2xl font-bold text-slate-800">
                                {stats.completed}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* ================= ASSESSMENT LIST ================= */}
            <section className="space-y-5">
                <div className="flex flex-col gap-1">
                    <h2 className="text-xl font-semibold text-slate-800 sm:text-2xl">
                        Assessment List
                    </h2>

                    <p className="text-sm text-slate-500">
                        All assessments associated with your offered courses.
                    </p>
                </div>

                <SectionFilter
                    assessments={assessments}
                    value={sectionFilter}
                    onChange={setSectionFilter}
                />

                <AssessmentList
                    assessments={assessments.filter((item) =>
                        matchesSectionFilter(item, sectionFilter)
                    )}
                />
            </section>
        </div>
    );
}