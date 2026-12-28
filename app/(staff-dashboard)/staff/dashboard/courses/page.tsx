"use client";

import { OFFERABLE_TERM_STATUSES } from "@/types/term.types";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BookOpen, ListPlus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

import type { ICourse, ICourseTerm } from "@/types/course.types";
import type { ICourseQuery } from "@/types/course.types"; // adjust to where it lives
import CourseList from "../../_components/courses/course-list";
import CourseOfferMultipleDialog from "../../_components/courses/course-offer-multiple-dialog";
import {
    useCourses,
    useOfferCourse,
    useOfferMultipleCourses,
    useUpdateCourseStatus,
} from "@/hooks/courses.hook";
import { useTerms } from "@/hooks/term.hook";
import { DataFilters } from "@/components/shared/filter";
import { useQueryFilter } from "@/hooks/queries.hook";
import { DataPagination } from "@/components/shared/customePagination";
import { useDisciplines } from "@/hooks/discipline.hooks";
import { getApiError } from "@/lib/profile.utils";
import { cleanDisciplineName } from "../offered-courses/offered-course-utils";
import { RawOption } from "../teachers/page";


const typeOptions = [
    { value: "Theory", label: "Theory" },
    { value: "Lab", label: "Lab" },
    { value: "Practical", label: "Practical" },
    { value: "Sessional", label: "Sessional" },
];

const statusOptions = [
    { value: "ACTIVE", label: "ACTIVE" },
    { value: "INACTIVE", label: "INACTIVE" },
    { value: "ARCHIVED", label: "ARCHIVED" },
];

const offeredOptions = [
    { value: "true", label: "Offered" },
    { value: "false", label: "Not Offered" },
];

const creditOptions = ["1", "1.5", "2", "3", "4"].map((c) => ({
    value: c,
    label: `${c} Credit${c === "1" ? "" : "s"}`,
}));

const readOptions = (source: unknown): RawOption[] =>
    Array.isArray(source)
        ? source
        : Array.isArray((source as { data?: unknown })?.data)
            ? (source as { data: RawOption[] }).data
            : [];

export default function CoursesPage() {
    const { getQuery } = useQueryFilter();

    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [isMultiOfferOpen, setIsMultiOfferOpen] = useState(false);

    // Filters come from the URL (set by DataFilters)
    const searchTerm = getQuery("searchTerm") || undefined;
    const discipline = getQuery("discipline") || undefined;
    const type = getQuery("type") || undefined;
    const credit = getQuery("credit") || undefined;
    const status = getQuery("status") || undefined;
    const isOfferedParam = getQuery("isOffered");
    const isOffered =
        isOfferedParam === "true" ? true : isOfferedParam === "false" ? false : undefined;

    // Go back to page 1 whenever a filter changes
    const filterKey = [searchTerm, discipline, type, credit, status, isOfferedParam].join("|");

    useEffect(() => {
        setPage(1);
    }, [filterKey]);

    const hasFilters = !!(
        searchTerm || discipline || type || credit || status || isOffered !== undefined
    );

    const query: ICourseQuery = {
        searchTerm,
        discipline,
        type,
        credit,
        status,
        isOffered,
        page,
        limit,
    };



    const {
        data: coursesResponse,
        isLoading,
        isFetching,
        isError,
        refetch,
    } = useCourses(query);

    // The multi-offer dialog needs ALL active courses, so load them only when it opens
    const { data: activeCoursesResponse } = useCourses(
        { status: "ACTIVE", limit: 500 },
        { enabled: isMultiOfferOpen },
    );

    const { data: termsResponse, isLoading: isLoadingTerms } = useTerms();
    const { data: disciplineData, isPending: disciplinePending } = useDisciplines();

    const disciplineOptions = readOptions(disciplineData).map((item) => ({
        value: item.name,
        label: cleanDisciplineName(item.name),
    }));

    const { mutateAsync: updateCourseStatus } = useUpdateCourseStatus();
    const { mutateAsync: offerCourse } = useOfferCourse();
    const { mutateAsync: offerMultipleCourses, isPending: isOfferingMultiple } =
        useOfferMultipleCourses();

    const courses: ICourse[] = coursesResponse?.data ?? [];
    const activeCourses: ICourse[] = activeCoursesResponse?.data ?? [];
    // Courses cannot be offered in a completed or cancelled term
    const terms: ICourseTerm[] = (termsResponse?.data ?? []).filter(
        (term: ICourseTerm) =>
            !!term.status && OFFERABLE_TERM_STATUSES.includes(term.status),
    );
    const total: number = coursesResponse?.meta?.total ?? 0;

    const handleStatusUpdate = async (
        courseId: string,
        status: ICourse["status"],
    ) => {
        try {
            await updateCourseStatus({ courseId, status });
            toast.success(`Course status updated to ${status}.`);
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Unable to update course status.",
            );
            throw error;
        }
    };

    const handleOfferCourse = async (
        courseId: string,
        disciplineId: string,
        termId: string,
        academicTerm: string,
        academicYear: string,
    ) => {
        try {
            await offerCourse({ courseId, disciplineId, termId, academicTerm, academicYear });
            toast.success("Course offered successfully.");
        } catch (error) {
            toast.error(
                getApiError(error, "Unable to offer this course."),
            );
            throw error;
        }
    };

    const handleOfferMultipleCourses = async (
        courseIds: string[],
        disciplineId: string,
        termId: string,
        academicTerm: string,
        academicYear: string,
    ) => {
        try {
            await offerMultipleCourses({ courseIds, disciplineId, termId, academicTerm, academicYear });
            toast.success(`${courseIds.length} course(s) offered successfully.`);
        } catch (error) {
            toast.error(
                getApiError(error, "Unable to offer the selected courses."),
            );
            throw error;
        }
    };

    // Skeleton only on the very first load, so the filters don't unmount while typing
    if (isLoading) {
        return (
            <div className="space-y-6 p-4 md:p-6">
                <Skeleton className="h-8 w-56" />
                <Skeleton className="h-4 w-80" />
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, index) => (
                        <Skeleton key={index} className="h-64 rounded-xl" />
                    ))}
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="space-y-4 p-6">
                <h1 className="text-2xl font-bold tracking-tight">Courses</h1>
                <p className="text-sm text-destructive">
                    Failed to load courses. Please try again.
                </p>
                <Button variant="outline" onClick={() => void refetch()}>
                    Retry
                </Button>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Courses</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Manage courses, update their status, and offer them in academic terms.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <Button onClick={() => setIsMultiOfferOpen(true)} >
                        <ListPlus />
                        Offer multiple courses
                    </Button>

                    <div className="flex items-center gap-2 rounded-lg border px-4 py-3">
                        <BookOpen className="size-5 text-primary" />
                        <div>
                            <p className="text-xs text-muted-foreground">
                                {hasFilters ? "Matching Courses" : "Total Courses"}
                            </p>
                            <p className="text-lg font-semibold">{total}</p>
                        </div>
                    </div>
                </div>
            </div>

            <DataFilters
                filters={[
                    {
                        type: "search",
                        key: "searchTerm",
                        label: "Search",
                        placeholder: "Search by course title or discipline...",
                        className: "w-full sm:w-80",
                    },
                    {
                        type: "select",
                        key: "discipline",
                        label: "Discipline",
                        allLabel: "All Disciplines",
                        options: disciplineOptions,
                        isLoading: disciplinePending,
                        className: "w-full sm:w-[260px]",
                    },
                    {
                        type: "select",
                        key: "type",
                        label: "Course Type",
                        allLabel: "All Types",
                        options: typeOptions,
                        className: "w-full sm:w-[180px]",
                    },
                    {
                        type: "select",
                        key: "credit",
                        label: "Credit",
                        allLabel: "All Credits",
                        options: creditOptions,
                        className: "w-full sm:w-[160px]",
                    },
                    {
                        type: "select",
                        key: "status",
                        label: "Status",
                        allLabel: "All Statuses",
                        options: statusOptions,
                        className: "w-full sm:w-[160px]",
                    },
                    {
                        type: "select",
                        key: "isOffered",
                        label: "Offered",
                        allLabel: "All",
                        options: offeredOptions,
                        className: "w-full sm:w-[160px]",
                    },
                ]}
            />

            {courses.length === 0 ? (
                <Card className="gap-0 py-0">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <BookOpen className="mb-4 size-10 text-muted-foreground" />
                        <h2 className="font-semibold">No courses found</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {hasFilters
                                ? "No courses match your filters. Try changing or clearing them."
                                : "Courses will appear here once they have been created."}
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className={isFetching ? "opacity-60 transition-opacity" : "transition-opacity"}>
                    <CourseList
                        courses={courses}
                        terms={terms}
                        isLoadingTerms={isLoadingTerms}
                        onStatusUpdate={handleStatusUpdate}
                        onOfferCourse={handleOfferCourse}
                    />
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

            {isMultiOfferOpen && (
                <CourseOfferMultipleDialog
                    courses={activeCourses}
                    terms={terms}
                    isLoadingTerms={isLoadingTerms}
                    isOffering={isOfferingMultiple}
                    onOfferMultipleCourses={handleOfferMultipleCourses}
                    onClose={() => setIsMultiOfferOpen(false)}
                />
            )}
        </div>
    );
}