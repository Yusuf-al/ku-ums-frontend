"use client";

import { useState } from "react";
import { Eye, PenLine, Plus, UserMinus, UserPlus } from "lucide-react";
import { toast } from "sonner";

import ButtonLink from "@/components/shared/ButtonLink";
import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import { DataTable, type Column } from "@/components/shared/DataTable";
import LeaderSummary from "@/components/shared/organization/leader-summary";
import { Button } from "@/components/ui/button";
import {
    useAssignHead,
    useCreateDiscipline,
    useDisciplines,
    useRemoveHead,
    useUpdateDiscipline,
} from "@/hooks/discipline.hooks";
import {
    useAssignDean,
    useCreateSchool,
    useRemoveDean,
    useSchools,
    useUpdateSchool,
} from "@/hooks/school.hooks";
import { toSortedList } from "@/lib/organization.utils";
import { getApiError } from "@/lib/profile.utils";
import type { IDiscipline, ILeader, IOrganizationPayload, ISchool } from "@/types/organization.types";
import AppointLeaderDialog from "./appoint-leader-dialog";
import OrganizationFormDialog from "./organization-form-dialog";

type OpenForm =
    | { type: "create-school" }
    | { type: "edit-school"; school: ISchool }
    | { type: "create-discipline"; school: ISchool }
    | { type: "edit-discipline"; discipline: IDiscipline };

const CODE_HINT = "Student and employee IDs contain it, so it can't change once the discipline has members.";

interface Post {
    kind: "school" | "discipline";
    id: string;
    name: string;
    leader: ILeader | null;
}

const POST_TITLE = { school: "Dean", discipline: "Discipline Head" } as const;

function getFormText(form: OpenForm) {
    switch (form.type) {
        case "create-school":
            return {
                title: "New school",
                description: "Add a school to the university.",
                submitText: "Create school",
                withLocation: true,
            };
        case "edit-school":
            return {
                title: "Edit school",
                description: form.school.name,
                submitText: "Save changes",
                current: form.school,
                withLocation: true,
            };
        case "create-discipline":
            return {
                title: "New discipline",
                description: `Add a discipline to ${form.school.name}.`,
                submitText: "Create discipline",
                codeHint: CODE_HINT,
            };
        case "edit-discipline":
            return {
                title: "Edit discipline",
                description: `${form.discipline.name}, ${form.discipline.school.name}`,
                submitText: "Save changes",
                current: form.discipline,
                codeHint: CODE_HINT,
            };
    }
}

/** Super admin only: the backend rejects every other role */
export default function UniversityStructurePage() {
    const [form, setForm] = useState<OpenForm | null>(null);
    const [appointing, setAppointing] = useState<Post | null>(null);
    const [removing, setRemoving] = useState<Post | null>(null);

    const schoolQuery = useSchools();
    const disciplineQuery = useDisciplines();
    const createSchool = useCreateSchool();
    const updateSchool = useUpdateSchool();
    const createDiscipline = useCreateDiscipline();
    const updateDiscipline = useUpdateDiscipline();
    const assignDean = useAssignDean();
    const assignHead = useAssignHead();
    const removeDean = useRemoveDean();
    const removeHead = useRemoveHead();

    const schools = toSortedList<ISchool>(schoolQuery.data?.data);
    const disciplines = toSortedList<IDiscipline>(disciplineQuery.data?.data);
    const isPending = schoolQuery.isPending || disciplineQuery.isPending;
    const error = schoolQuery.error ?? disciplineQuery.error;

    const isSaving = [createSchool, updateSchool, createDiscipline, updateDiscipline].some(
        (mutation) => mutation.isPending,
    );

    const save = (open: OpenForm, payload: IOrganizationPayload) => {
        switch (open.type) {
            case "create-school":
                return createSchool.mutateAsync(payload);
            case "edit-school":
                return updateSchool.mutateAsync({ id: open.school.id, payload });
            case "create-discipline":
                return createDiscipline.mutateAsync({ ...payload, schoolId: open.school.id });
            case "edit-discipline":
                return updateDiscipline.mutateAsync({ id: open.discipline.id, payload });
        }
    };

    const handleSubmit = async (payload: IOrganizationPayload) => {
        if (!form) return;

        try {
            const response = await save(form, payload);
            toast.success(response.message);
            setForm(null);
        } catch (error) {
            toast.error(getApiError(error));
        }
    };

    const handleAppoint = async (teacherId: string) => {
        if (!appointing) return;
        const { kind, id } = appointing;

        try {
            const assign = kind === "school" ? assignDean : assignHead;
            const response = await assign.mutateAsync({ id, teacherId });
            toast.success(response.message);
            setAppointing(null);
        } catch (error) {
            toast.error(getApiError(error));
        }
    };

    const handleRemove = async () => {
        if (!removing) return;
        const { kind, id } = removing;

        try {
            const response = await (kind === "school" ? removeDean : removeHead).mutateAsync(id);
            toast.success(response.message);
        } catch (error) {
            toast.error(getApiError(error));
        }
        setRemoving(null);
    };

    const postActions = (post: Post) => {
        const title = POST_TITLE[post.kind].toLowerCase();

        return (
            <div className="flex shrink-0 gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    aria-label={`${post.leader ? "Replace" : "Appoint"} ${title} of ${post.name}`}
                    onClick={() => setAppointing(post)}
                >
                    <UserPlus />
                    {post.leader ? "Replace" : "Appoint"}
                </Button>
                {post.leader && (
                    <Button
                        variant="outline"
                        size="sm"
                        aria-label={`Remove ${title} of ${post.name}`}
                        onClick={() => setRemoving(post)}
                    >
                        <UserMinus />
                        Remove
                    </Button>
                )}
            </div>
        );
    };

    const columns: Column<IDiscipline>[] = [
        {
            key: "name",
            label: "Discipline",
            width: "30%",
            render: ({ name, email, phone }) => (
                <>
                    <p className="font-semibold text-foreground">{name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        {[email, phone].filter(Boolean).join(" · ")}
                    </p>
                </>
            ),
        },
        { key: "code", label: "Code", accessor: "code", width: "8%" },
        {
            key: "head",
            label: "Discipline Head",
            render: ({ id, name, head }) => (
                <div className="flex items-center justify-between gap-4">
                    <LeaderSummary leader={head} title="Discipline Head" />
                    {postActions({ kind: "discipline", id, name, leader: head })}
                </div>
            ),
        },
        {
            key: "actions",
            label: "Actions",
            align: "right",
            render: (discipline) => (
                <div className="flex justify-end gap-2">
                    <ButtonLink
                        href={`/disciplines/${discipline.id}`}
                        variant="outline"
                        size="sm"
                        aria-label={`View ${discipline.name}`}
                    >
                        <Eye />
                        View
                    </ButtonLink>
                    <Button
                        variant="outline"
                        size="sm"
                        aria-label={`Edit ${discipline.name}`}
                        onClick={() => setForm({ type: "edit-discipline", discipline })}
                    >
                        <PenLine />
                        Edit
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">University Structure</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {isPending || error
                            ? "Schools and their disciplines."
                            : `${schools.length} schools, ${disciplines.length} disciplines`}
                    </p>
                </div>
                <Button onClick={() => setForm({ type: "create-school" })}>
                    <Plus />
                    New school
                </Button>
            </div>

            {isPending && <div className="h-64 animate-pulse rounded-xl bg-muted" />}

            {error && (
                <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
                    {getApiError(error)}
                </p>
            )}

            {!isPending && !error && schools.length === 0 && (
                <p className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
                    No schools yet. Create the first one.
                </p>
            )}

            {!isPending &&
                !error &&
                schools.map((school) => (
                    <section key={school.id} aria-label={school.name} className="space-y-3">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div className="min-w-0">
                                <h2 className="text-lg font-semibold text-foreground">{school.name}</h2>
                                <p className="text-sm text-muted-foreground">
                                    {[school.code, school.location, school.email, school.phone].filter(Boolean).join(" · ")}
                                </p>
                            </div>
                            <div className="flex shrink-0 flex-wrap gap-2">
                                <ButtonLink href={`/schools/${school.id}`} variant="outline" size="sm">
                                    <Eye />
                                    View
                                </ButtonLink>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setForm({ type: "edit-school", school })}
                                >
                                    <PenLine />
                                    Edit school
                                </Button>
                                <Button size="sm" onClick={() => setForm({ type: "create-discipline", school })}>
                                    <Plus />
                                    Add discipline
                                </Button>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-5 py-4">
                            <LeaderSummary leader={school.dean} title="Dean" />
                            {postActions({ kind: "school", id: school.id, name: school.name, leader: school.dean })}
                        </div>

                        <DataTable
                            data={disciplines.filter(({ schoolId }) => schoolId === school.id)}
                            columns={columns}
                            rowKey="id"
                            minWidth={1080}
                            caption={`Disciplines of ${school.name}`}
                            emptyMessage="No disciplines in this school yet."
                        />
                    </section>
                ))}

            {appointing && (
                <AppointLeaderDialog
                    post={POST_TITLE[appointing.kind]}
                    kind={appointing.kind}
                    name={appointing.name}
                    current={appointing.leader?.name ?? null}
                    isPending={assignDean.isPending || assignHead.isPending}
                    onSubmit={handleAppoint}
                    onClose={() => setAppointing(null)}
                />
            )}

            {removing && (
                <ConfirmSubmitDialog
                    open
                    onOpenChange={() => setRemoving(null)}
                    title={`Remove ${POST_TITLE[removing.kind].toLowerCase()}?`}
                    description={`${removing.leader?.name} will no longer hold this post in ${removing.name}. It stays vacant until you appoint someone.`}
                    confirmText="Yes, remove"
                    isLoading={removeDean.isPending || removeHead.isPending}
                    onConfirm={handleRemove}
                />
            )}

            {form && (
                <OrganizationFormDialog
                    {...getFormText(form)}
                    isPending={isSaving}
                    onSubmit={handleSubmit}
                    onClose={() => setForm(null)}
                />
            )}
        </main>
    );
}
