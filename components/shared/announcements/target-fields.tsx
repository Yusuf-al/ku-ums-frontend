"use client";

import { SCOPE_LABELS, SCOPES } from "@/lib/announcement.utils";
import type { AnnouncementScope, IAnnouncementOptions, IAnnouncementTarget } from "@/types/announcement.types";

export interface ITargetValues {
    scope: AnnouncementScope;
    admissionSession: string;
    disciplineId: string;
    schoolId: string;
}

const ALL = "ALL";
const labelClass = "mb-1.5 block text-xs font-semibold text-muted-foreground uppercase";
const selectClass =
    "h-10 w-full rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25 disabled:opacity-50";

/** Staff and heads have one discipline and one school, so those are filled in */
export const getInitialTarget = (options: IAnnouncementOptions): ITargetValues => ({
    scope: options.disciplines.length ? "DISCIPLINE" : "UNIVERSITY",
    admissionSession: "",
    disciplineId: options.disciplines.length === 1 ? options.disciplines[0].id : "",
    schoolId: options.schools.length === 1 ? options.schools[0].id : "",
});

/** Only the fields of the chosen scope, null while something is missing */
export const toTarget = (values: ITargetValues): IAnnouncementTarget | null => {
    const { scope, admissionSession, disciplineId, schoolId } = values;

    if (scope === "UNIVERSITY") return { scope };
    if (scope === "SCHOOL") return schoolId ? { scope, schoolId } : null;
    if (!disciplineId) return null;
    if (scope === "DISCIPLINE") return { scope, disciplineId };
    if (!admissionSession) return null;

    return disciplineId === ALL
        ? { scope, admissionSession }
        : { scope, admissionSession, disciplineId };
};

interface Props {
    options: IAnnouncementOptions;
    values: ITargetValues;
    isDisabled: boolean;
    onChange: (values: ITargetValues) => void;
}

export default function TargetFields({ options, values, isDisabled, onChange }: Props) {
    const { scope, disciplineId } = values;
    const isSession = scope === "ADMISSION_SESSION";
    const canUseAll = isSession && options.canPostToWholeSession;

    const sessions =
        disciplineId === ALL
            ? [...new Set(options.disciplines.flatMap((item) => item.admissionSessions))].sort().reverse()
            : (options.disciplines.find((item) => item.id === disciplineId)?.admissionSessions ?? []);

    const select = (key: keyof ITargetValues) => ({
        id: `announcement-${key}`,
        value: values[key],
        disabled: isDisabled,
        className: selectClass,
    });

    const changeScope = (next: AnnouncementScope) =>
        onChange({
            ...values,
            scope: next,
            disciplineId: disciplineId === ALL ? "" : disciplineId,
            admissionSession: "",
        });

    return (
        <div className="grid gap-4 sm:grid-cols-3">
            <div>
                <label htmlFor="announcement-scope" className={labelClass}>Visible to</label>
                <select {...select("scope")} onChange={(event) => changeScope(event.target.value as AnnouncementScope)}>
                    {SCOPES.map((value) => (
                        <option key={value} value={value}>{SCOPE_LABELS[value]}</option>
                    ))}
                </select>
            </div>

            {(isSession || scope === "DISCIPLINE") && (
                <div>
                    <label htmlFor="announcement-disciplineId" className={labelClass}>Discipline</label>
                    <select
                        {...select("disciplineId")}
                        onChange={(event) =>
                            onChange({ ...values, disciplineId: event.target.value, admissionSession: "" })
                        }
                    >
                        <option value="">Select a discipline</option>
                        {canUseAll && <option value={ALL}>All disciplines</option>}
                        {options.disciplines.map(({ id, name }) => (
                            <option key={id} value={id}>{name}</option>
                        ))}
                    </select>
                </div>
            )}

            {isSession && (
                <div>
                    <label htmlFor="announcement-admissionSession" className={labelClass}>Admission session</label>
                    <select
                        {...select("admissionSession")}
                        disabled={isDisabled || !sessions.length}
                        onChange={(event) => onChange({ ...values, admissionSession: event.target.value })}
                    >
                        <option value="">
                            {disciplineId && !sessions.length ? "No students yet" : "Select a session"}
                        </option>
                        {sessions.map((session) => (
                            <option key={session} value={session}>{session}</option>
                        ))}
                    </select>
                </div>
            )}

            {scope === "SCHOOL" && (
                <div>
                    <label htmlFor="announcement-schoolId" className={labelClass}>School</label>
                    <select
                        {...select("schoolId")}
                        onChange={(event) => onChange({ ...values, schoolId: event.target.value })}
                    >
                        <option value="">Select a school</option>
                        {options.schools.map(({ id, name }) => (
                            <option key={id} value={id}>{name}</option>
                        ))}
                    </select>
                </div>
            )}
        </div>
    );
}

/** The audience of a rejected announcement, to start the form with */
export const toTargetValues = (target: {
    scope: AnnouncementScope;
    admissionSession: string | null;
    discipline: { id: string } | null;
    school: { id: string } | null;
}): ITargetValues => ({
    scope: target.scope,
    admissionSession: target.admissionSession ?? "",
    disciplineId: target.discipline?.id ?? (target.scope === "ADMISSION_SESSION" ? ALL : ""),
    schoolId: target.school?.id ?? "",
});
