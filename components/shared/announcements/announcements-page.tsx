"use client";

import { Suspense, useState } from "react";
import { Plus } from "lucide-react";

import { DataPagination } from "@/components/shared/customePagination";
import ReviewNotice from "@/components/shared/result-review/review-notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    useAnnouncementApprovals,
    useAnnouncementFeed,
    useAnnouncementOptions,
    useMyAnnouncements,
} from "@/hooks/announcement.hook";
import { useQueryFilter } from "@/hooks/queries.hook";
import { ANNOUNCEMENT_STATUS, SCOPE_LABELS } from "@/lib/announcement.utils";
import { getApiError } from "@/lib/profile.utils";
import type { IAnnouncementDetails, IAnnouncementList } from "@/types/announcement.types";
import AnnouncementCard from "./announcement-card";
import AnnouncementComposer from "./announcement-composer";
import AnnouncementDetailsDialog from "./announcement-details-dialog";

const selectClass =
    "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-brand/40 sm:w-56";

type Tab = "feed" | "mine" | "approvals";

interface ListProps {
    data: IAnnouncementList | undefined;
    isPending: boolean;
    isFetching: boolean;
    error: unknown;
    emptyText: string;
    showStatus?: boolean;
}

function AnnouncementList({ data, isPending, isFetching, error, emptyText, showStatus }: ListProps) {
    const { updateQuery } = useQueryFilter();

    if (error) return <ReviewNotice tone="error">{getApiError(error)}</ReviewNotice>;
    if (isPending || !data) return <ReviewNotice tone="neutral">Loading announcements...</ReviewNotice>;
    // The last item of a later page was just decided: there are still earlier pages
    if (!data.data.length && !data.meta.total) return <ReviewNotice tone="neutral">{emptyText}</ReviewNotice>;

    return (
        <div className="space-y-4" aria-busy={isFetching}>
            {data.data.map((announcement) => (
                <AnnouncementCard
                    key={announcement.id}
                    announcement={announcement}
                    showStatus={showStatus}
                    onOpen={() => updateQuery("id", announcement.id)}
                />
            ))}
            <DataPagination totalItems={data.meta.total} itemLabel="announcements" isLoading={isFetching} syncUrl />
        </div>
    );
}

const usePaging = () => {
    const { getQuery } = useQueryFilter();
    return { page: Number(getQuery("page")) || 1, limit: Number(getQuery("limit")) || 10 };
};

function Feed() {
    const { getQuery, updateQueries } = useQueryFilter();
    const paging = usePaging();
    const scope = getQuery("scope");
    const searchTerm = getQuery("search");
    const [search, setSearch] = useState(searchTerm);
    const list = useAnnouncementFeed({
        ...paging,
        scope: scope || undefined,
        searchTerm: searchTerm || undefined,
    });

    return (
        <section aria-label="Announcements" className="space-y-4">
            <form
                className="flex flex-col gap-3 sm:flex-row"
                onSubmit={(event) => {
                    event.preventDefault();
                    updateQueries({ search, page: null });
                }}
            >
                <Input
                    type="search"
                    aria-label="Search announcements"
                    placeholder="Search announcements"
                    value={search}
                    onChange={(event) => {
                        setSearch(event.target.value);
                        if (!event.target.value) updateQueries({ search: null, page: null });
                    }}
                    className="flex-1"
                />
                <select
                    aria-label="Audience"
                    value={scope}
                    onChange={(event) => updateQueries({ scope: event.target.value, page: null })}
                    className={selectClass}
                >
                    <option value="">All announcements</option>
                    {Object.entries(SCOPE_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </select>
            </form>
            <AnnouncementList
                {...list}
                emptyText={scope || searchTerm ? "Nothing matches your search." : "There are no announcements yet."}
            />
        </section>
    );
}

function Mine() {
    const { getQuery, updateQueries } = useQueryFilter();
    const status = getQuery("status");
    const list = useMyAnnouncements({ ...usePaging(), status: status || undefined });

    return (
        <section aria-label="My posts" className="space-y-4">
            <select
                aria-label="Status"
                value={status}
                onChange={(event) => updateQueries({ status: event.target.value, page: null })}
                className={selectClass}
            >
                <option value="">Every status</option>
                {Object.entries(ANNOUNCEMENT_STATUS).map(([value, { label }]) => (
                    <option key={value} value={value}>{label}</option>
                ))}
            </select>
            <AnnouncementList
                {...list}
                showStatus
                emptyText={status ? "Nothing has this status." : "You have not posted anything yet."}
            />
        </section>
    );
}

function Approvals() {
    const { getQuery, updateQueries } = useQueryFilter();
    const status = getQuery("status") === "DECIDED" ? "DECIDED" : "PENDING";
    const list = useAnnouncementApprovals({ ...usePaging(), status });

    return (
        <section aria-label="Approvals" className="space-y-4">
            <select
                aria-label="Approval status"
                value={status}
                onChange={(event) => updateQueries({ status: event.target.value, page: null })}
                className={selectClass}
            >
                <option value="PENDING">Waiting for me</option>
                <option value="DECIDED">Decided by me</option>
            </select>
            <AnnouncementList
                {...list}
                showStatus
                emptyText={status === "PENDING" ? "Nothing is waiting for your approval." : "No decisions yet."}
            />
        </section>
    );
}

function Announcements() {
    const { getQuery, updateQuery, updateQueries } = useQueryFilter();
    /** An announcement = correct that rejected one */
    const [composer, setComposer] = useState<"new" | IAnnouncementDetails | null>(null);

    const { data: options } = useAnnouncementOptions();
    const { data: waiting } = useAnnouncementApprovals({ status: "PENDING", limit: 1 }, !!options?.canApprove);

    const tabs: { value: Tab; label: string; count?: number }[] = [
        { value: "feed", label: "Announcements" },
        ...(options?.canPost ? [{ value: "mine" as const, label: "My posts" }] : []),
        ...(options?.canApprove
            ? [{ value: "approvals" as const, label: "Approvals", count: waiting?.meta.total }]
            : []),
    ];
    const tab = tabs.find(({ value }) => value === getQuery("tab"))?.value ?? "feed";
    const openId = getQuery("id");

    return (
        <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Announcements</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        News from the university, your school and your discipline.
                    </p>
                </div>
                {options?.canPost && (
                    <Button onClick={() => setComposer("new")}>
                        <Plus />
                        New announcement
                    </Button>
                )}
            </div>

            {tabs.length > 1 && (
                <nav aria-label="Announcement lists" className="flex gap-1 overflow-x-auto border-b">
                    {tabs.map(({ value, label, count }) => (
                        <button
                            key={value}
                            type="button"
                            aria-current={tab === value ? "page" : undefined}
                            onClick={() =>
                                // Every list has its own filters and pages
                                updateQueries({
                                    tab: value === "feed" ? null : value,
                                    page: null,
                                    status: null,
                                    scope: null,
                                    search: null,
                                })
                            }
                            className="-mb-px flex cursor-pointer items-center gap-2 border-b-2 border-transparent px-4 py-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-[current=page]:border-brand aria-[current=page]:text-primary"
                        >
                            {label}
                            {!!count && (
                                <span className="rounded-full bg-highlight px-2 py-0.5 text-xs font-bold text-white">
                                    {count}
                                </span>
                            )}
                        </button>
                    ))}
                </nav>
            )}

            {tab === "feed" && <Feed />}
            {tab === "mine" && <Mine />}
            {tab === "approvals" && <Approvals />}

            {openId && !composer && (
                <AnnouncementDetailsDialog
                    key={openId}
                    id={openId}
                    onEdit={setComposer}
                    onClose={() => updateQuery("id", null)}
                />
            )}
            {composer && options && (
                <AnnouncementComposer
                    options={options}
                    rejected={composer === "new" ? undefined : composer}
                    onClose={() => {
                        setComposer(null);
                        if (openId) updateQuery("id", null);
                    }}
                />
            )}
        </main>
    );
}

/** The same page in every portal: the backend decides what each user can do */
export default function AnnouncementsPage() {
    // The tab, the filters and the open announcement live in the URL
    return (
        <Suspense>
            <Announcements />
        </Suspense>
    );
}
