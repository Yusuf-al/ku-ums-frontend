"use client";

import { useEffect, useState } from "react";
import { BookOpen, ListChecks, RefreshCw } from "lucide-react";

import { useAllOfferedCourses, useOfferedCourses } from "@/hooks/courses.hook";
import { useQueryFilter } from "@/hooks/queries.hook";
import { useAuth } from "@/context/auth.context";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DataFilters } from "@/components/shared/filter";
import { DataPagination } from "@/components/shared/customePagination";

import type {
    IOfferedCourse,
} from "@/types/offered-course.types"; // adjust to where the query type lives
import OfferedCourseList from "../../_components/offered-courses/offered-course-list";
import { IOfferedCourseFilters } from "@/types/course.types";
import { MultipleOfferedCourseStatusModal } from "../../_components/offered-courses/offered-course-status-modal";

const academicYearOptions = ["1st Year", "2nd Year", "3rd Year", "4th Year"].map(
    (v) => ({ value: v, label: v }),
);

const academicTermOptions = ["1st Term", "2nd Term", "Short Term"].map((v) => ({
    value: v,
    label: v,
}));

const NO_COURSES: IOfferedCourse[] = [];

export default function OfferedCoursesPage() {
    const { getQuery } = useQueryFilter();
    const { user, isPending: isAuthPending } = useAuth();

    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [bulkOpen, setBulkOpen] = useState(false);

    // Locked to the staff member's own discipline (undefined for admins = see all)
    const staffDisciplineId = user?.staffProfile?.disciplineId;

    const academicYear = getQuery("academicYear") || undefined;
    const academicTerm = getQuery("academicTerm") || undefined;

    // Back to page 1 whenever a filter changes
    const filterKey = [academicYear, academicTerm].join("|");
    useEffect(() => {
        setPage(1);
    }, [filterKey]);

    const query: IOfferedCourseFilters = {
        academicYear,
        academicTerm,
        disciplineId: staffDisciplineId,
        page,
        limit,
    };

    const hasFilters = !!(academicYear || academicTerm);

    const {
        data: offeredCoursesResponse,
        isLoading,
        isFetching,
        isError,
        refetch,
        isRefetching,
    } = useOfferedCourses(query, { enabled: !isAuthPending }); // wait for the user so we never fetch unfiltered first

    // The status dialog lists every course of these filters, not only this page
    const { data: allOfferedCourses = NO_COURSES, isLoading: isLoadingAll } =
        useAllOfferedCourses(
            { academicYear, academicTerm, disciplineId: staffDisciplineId },
            { enabled: bulkOpen },
        );

    const offeredCourses: IOfferedCourse[] = offeredCoursesResponse?.data ?? [];
    const total: number = offeredCoursesResponse?.meta?.total ?? 0;

    // Skeleton only on the first load, so filters don't unmount while changing
    if (isLoading || isAuthPending) {
        return (
            <div className="space-y-6">
                <div className="space-y-2">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-4 w-80 max-w-full" />
                </div>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, index) => (
                        <Skeleton key={index} className="h-[470px] rounded-xl" />
                    ))}
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="space-y-4">
                <h1 className="text-2xl font-bold tracking-tight">Offered Courses</h1>
                <Card className="gap-0 py-0">
                    <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
                        <p className="text-sm text-destructive">
                            Failed to load offered courses.
                        </p>
                        <Button
                            variant="outline"
                            onClick={() => void refetch()}
                            isDisabled={isRefetching}
                        >
                            <RefreshCw
                                className={`${isRefetching ? "animate-spin" : ""}`}
                            />
                            Try again
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Offered Courses
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        View course offerings, academic terms, instructors, and offering details.
                    </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <Button
                        onClick={() => setBulkOpen(true)}
                    >
                        <ListChecks />
                        Update status
                    </Button>

                    <div className="flex items-center gap-3 rounded-lg border px-4 py-3">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <BookOpen className="size-5" />
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">
                                {hasFilters ? "Matching Offerings" : "Total Offerings"}
                            </p>
                            <p className="text-xl font-semibold">{total}</p>
                        </div>
                    </div>
                </div>
            </div>

            <DataFilters
                filters={[
                    {
                        type: "select",
                        key: "academicYear",
                        label: "Academic Year",
                        allLabel: "All Years",
                        options: academicYearOptions,
                        className: "w-full sm:w-[180px]",
                    },
                    {
                        type: "select",
                        key: "academicTerm",
                        label: "Academic Term",
                        allLabel: "All Terms",
                        options: academicTermOptions,
                        className: "w-full sm:w-[180px]",
                    },
                ]}
            />

            {offeredCourses.length === 0 ? (
                <Card className="gap-0 py-0">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <BookOpen className="mb-4 size-12 text-muted-foreground" />
                        <h2 className="font-semibold">
                            {hasFilters ? "No matching offerings" : "No offered courses yet"}
                        </h2>
                        <p className="mt-1 max-w-md text-sm text-muted-foreground">
                            {hasFilters
                                ? "No offerings match your filters. Try changing or clearing them."
                                : "Course offerings will appear here after courses have been assigned to academic terms."}
                        </p>
                        <Button
                            className="mt-5"
                            variant="outline"
                            onClick={() => void refetch()}
                            isDisabled={isRefetching}
                        >
                            <RefreshCw
                                className={`${isRefetching ? "animate-spin" : ""}`}
                            />
                            Refresh
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className={isFetching ? "opacity-60 transition-opacity" : "transition-opacity"}>
                    <div className="mb-3 text-sm text-muted-foreground">
                        Showing {offeredCourses.length} of {total} course offering
                        {total === 1 ? "" : "s"}
                    </div>

                    <OfferedCourseList offeredCourses={offeredCourses} />
                </div>
            )}

            {total > 0 && (
                <DataPagination
                    totalItems={total}
                    syncUrl={false}
                    page={page}
                    limit={limit}
                    onPageChange={setPage}
                    onLimitChange={setLimit}
                />
            )}

            {/* Bulk status modal */}
            <MultipleOfferedCourseStatusModal
                open={bulkOpen}
                onClose={() => setBulkOpen(false)}
                offeredCourses={allOfferedCourses}
                isLoading={isLoadingAll}
            />
        </div>
    );
}