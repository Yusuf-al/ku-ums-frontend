"use client";

import { useState } from "react";
import { PenLine, Plus } from "lucide-react";
import { toast } from "sonner";

import { DataTable, type Column } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { useCreateDiscipline, useDisciplines, useUpdateDiscipline } from "@/hooks/discipline.hooks";
import { useCreateSchool, useSchools, useUpdateSchool } from "@/hooks/school.hooks";
import { getApiError } from "@/lib/profile.utils";
import type { IDiscipline, IOrganizationPayload, ISchool } from "@/types/organization.types";
import OrganizationFormDialog from "./organization-form-dialog";

type OpenForm =
    | { type: "create-school" }
    | { type: "edit-school"; school: ISchool }
    | { type: "create-discipline"; school: ISchool }
    | { type: "edit-discipline"; discipline: IDiscipline };

const CODE_HINT = "Student and employee IDs contain it, so it can't change once the discipline has members.";

/** The API answers with a text instead of a list when there is nothing yet */
function toSortedList<T extends { name: string }>(data: unknown): T[] {
    return Array.isArray(data)
        ? [...(data as T[])].sort((a, b) => a.name.localeCompare(b.name))
        : [];
}

function getFormText(form: OpenForm) {
    switch (form.type) {
        case "create-school":
            return { title: "New school", description: "Add a school to the university.", submitText: "Create school" };
        case "edit-school":
            return { title: "Edit school", description: form.school.name, submitText: "Save changes", current: form.school };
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

    const schoolQuery = useSchools();
    const disciplineQuery = useDisciplines();
    const createSchool = useCreateSchool();
    const updateSchool = useUpdateSchool();
    const createDiscipline = useCreateDiscipline();
    const updateDiscipline = useUpdateDiscipline();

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

    const columns: Column<IDiscipline>[] = [
        {
            key: "name",
            label: "Discipline",
            width: "40%",
            render: ({ name, description }) => (
                <>
                    <p className="font-semibold text-foreground">{name}</p>
                    {description && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{description}</p>
                    )}
                </>
            ),
        },
        { key: "code", label: "Code", accessor: "code", width: "12%" },
        { key: "email", label: "Email", accessor: "email", width: "22%" },
        { key: "phone", label: "Phone", accessor: "phone", width: "14%" },
        {
            key: "edit",
            label: "Edit",
            align: "right",
            render: (discipline) => (
                <Button
                    variant="outline"
                    size="sm"
                    aria-label={`Edit ${discipline.name}`}
                    onClick={() => setForm({ type: "edit-discipline", discipline })}
                >
                    <PenLine />
                    Edit
                </Button>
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
                                    {[school.code, school.email, school.phone].filter(Boolean).join(" · ")}
                                </p>
                            </div>
                            <div className="flex shrink-0 gap-2">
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

                        <DataTable
                            data={disciplines.filter(({ schoolId }) => schoolId === school.id)}
                            columns={columns}
                            rowKey="id"
                            minWidth={760}
                            caption={`Disciplines of ${school.name}`}
                            emptyMessage="No disciplines in this school yet."
                        />
                    </section>
                ))}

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
