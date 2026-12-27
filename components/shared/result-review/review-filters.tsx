"use client";

import { DataFilters } from "@/components/shared/filter";
import { useQueryFilter } from "@/hooks/queries.hook";
import type { IReviewFilterOptions, IReviewQuery } from "@/types/resultReview.types";

export const REVIEW_LIMIT = 20;

/** The filters live in the URL: ?searchTerm=&academicYear=&academicTerm=&admissionSession=&courseCode=&status= */
export function useReviewQuery(): IReviewQuery {
    const { getQuery } = useQueryFilter();

    return {
        searchTerm: getQuery("searchTerm") || undefined,
        academicYear: getQuery("academicYear") || undefined,
        academicTerm: getQuery("academicTerm") || undefined,
        admissionSession: getQuery("admissionSession") || undefined,
        courseCode: getQuery("courseCode") || undefined,
        status: getQuery("status") || undefined,
        page: Number(getQuery("page")) || 1,
        limit: Number(getQuery("limit")) || REVIEW_LIMIT,
    };
}

const toOptions = (values: string[]) => values.map((value) => ({ value, label: value }));

/** The options come from the server: only values that occur in this discipline and term */
export default function ReviewFilters({ options }: { options: IReviewFilterOptions }) {
    return (
        <DataFilters
            filters={[
                {
                    type: "search",
                    key: "searchTerm",
                    label: "Search",
                    placeholder: "Student name, ID, course code or title",
                    className: "w-full sm:w-[340px]",
                },
                {
                    type: "select",
                    key: "academicYear",
                    label: "Year",
                    allLabel: "All years",
                    options: toOptions(options.academicYears),
                    className: "w-full sm:w-[140px]",
                },
                {
                    type: "select",
                    key: "academicTerm",
                    label: "Term",
                    allLabel: "All terms",
                    options: toOptions(options.academicTerms),
                    className: "w-full sm:w-[140px]",
                },
                {
                    type: "select",
                    key: "admissionSession",
                    label: "Admission session",
                    allLabel: "All sessions",
                    options: toOptions(options.admissionSessions),
                    className: "w-full sm:w-[160px]",
                },
                {
                    type: "select",
                    key: "courseCode",
                    label: "Course",
                    allLabel: "All courses",
                    options: options.courses.map(({ courseCode, title }) => ({
                        value: courseCode,
                        label: `${courseCode} · ${title}`,
                    })),
                    className: "w-full sm:w-[280px]",
                },
            ]}
        />
    );
}
