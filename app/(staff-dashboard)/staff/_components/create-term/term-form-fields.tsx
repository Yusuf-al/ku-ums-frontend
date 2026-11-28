"use client";

import type { ReactNode } from "react";
import { CalendarDays, Check, ClipboardList, Flag, type LucideIcon } from "lucide-react";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import {
    yearOptions,
    academicSessionOptions,
} from "@/lib/term-options";
import { DatePicker } from "@/components/shared/DatePicker";

// Dates are always stored as plain "YYYY-MM-DD" strings, e.g. "2026-01-01".
function toDateString(v: unknown): string {
    if (v instanceof Date && !isNaN(v.getTime())) {
        const pad = (n: number) => String(n).padStart(2, "0");
        return `${v.getFullYear()}-${pad(v.getMonth() + 1)}-${pad(v.getDate())}`;
    }
    return typeof v === "string" ? v : "";
}

interface TermFormFieldsProps {
    form: any;
}

const statuses = [
    { label: "Planned", value: "PLANNED", hint: "Not started yet", dot: "bg-slate-400" },
    { label: "Registration Open", value: "REGISTRATION_OPEN", hint: "Students can register", dot: "bg-[#00AEEF]" },
    { label: "In Progress", value: "IN_PROGRESS", hint: "Classes running", dot: "bg-emerald-500" },
    { label: "Completed", value: "COMPLETED", hint: "Term has ended", dot: "bg-[#123B59]" },
    { label: "Cancelled", value: "CANCELLED", hint: "Term called off", dot: "bg-red-500" },
];

const termNames = [
    { label: "1st Term", value: "1st Term" },
    { label: "2nd Term", value: "2nd Term" },
    { label: "Short Term", value: "Short Term" },
];

const termNumbers = [
    { label: "1", value: "1" },
    { label: "2", value: "2" },
];

// Picking a regular term name pre-fills the matching term number.
const termNameToNo: Record<string, string> = {
    "1st Term": "1",
    "2nd Term": "2",
};

const labelClass = "text-[13px] font-medium text-slate-700";
const controlClass =
    "h-10 rounded-lg border-slate-200 bg-white px-3 text-sm shadow-none transition focus-visible:border-[#00AEEF] focus-visible:ring-2 focus-visible:ring-[#00AEEF]/20";
function RequiredMark() {
    return <span className="ml-0.5 text-[#F58220]">*</span>;
}

function Optional() {
    return <span className="font-normal text-slate-400">(optional)</span>;
}

function Hint({ children }: { children: ReactNode }) {
    return <p className="text-xs leading-4 text-slate-400">{children}</p>;
}

function Section({
    icon: Icon,
    title,
    description,
    children,
}: {
    icon: LucideIcon;
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-start gap-3 border-b border-slate-100 pb-4">
                <div className="rounded-xl bg-[#E8F7FD] p-2.5 text-[#007FAE]">
                    <Icon size={18} />
                </div>
                <div>
                    <h3 className="text-sm font-semibold text-[#123B59]">{title}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">{description}</p>
                </div>
            </div>
            <FieldGroup className="grid gap-5 sm:grid-cols-2">{children}</FieldGroup>
        </section>
    );
}

/** Status picker: plain radio cards, so it never depends on Select internals. */
function StatusPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    return (
        <div role="radiogroup" aria-labelledby="term-status-label" className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {statuses.map((status) => {
                const checked = value === status.value;
                return (
                    <button
                        key={status.value}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        onClick={() => onChange(status.value)}
                        className={`group flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AEEF]/40 ${checked
                            ? "border-[#00AEEF] bg-[#F2F9FC] shadow-sm"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                            }`}
                    >
                        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${status.dot}`} />
                        <span className="min-w-0 flex-1">
                            <span className={`block text-sm ${checked ? "font-semibold text-[#123B59]" : "font-medium text-slate-700"}`}>
                                {status.label}
                            </span>
                            <span className="block truncate text-[11px] text-slate-400">{status.hint}</span>
                        </span>
                        <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${checked ? "border-[#00AEEF] bg-[#00AEEF] text-white" : "border-slate-300 text-transparent"
                                }`}
                        >
                            <Check size={12} strokeWidth={3} />
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

/** Current-term toggle: a plain switch button, independent of the Checkbox component. */
function CurrentTermSwitch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
    return (
        <div
            className={`flex items-center justify-between gap-4 rounded-xl border p-4 transition ${checked ? "border-[#00AEEF]/50 bg-[#F2F9FC]" : "border-slate-200 bg-slate-50/60"
                }`}
        >
            <div className="space-y-1">
                <p id="current-term-label" className="text-sm font-semibold text-[#123B59]">Current Term</p>
                <p className="text-xs leading-5 text-slate-500">
                    Mark this as the current academic term. It will be highlighted across the portal.
                </p>
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-labelledby="current-term-label"
                onClick={() => onChange(!checked)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AEEF]/40 ${checked ? "bg-[#00AEEF]" : "bg-slate-300"
                    }`}
            >
                <span
                    className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0"
                        }`}
                />
            </button>
        </div>
    );
}

export default function TermFormFields({ form }: TermFormFieldsProps) {
    return (
        <div className="space-y-5">
            {/* ───────── Term details ───────── */}
            <Section
                icon={ClipboardList}
                title="Term details"
                description="Identify the term and the session it belongs to."
            >
                <form.Field name="year">
                    {(field: any) => (
                        <Field className="gap-2">
                            <FieldLabel className={labelClass}>Year <RequiredMark /></FieldLabel>
                            <Select
                                value={field.state.value || null}
                                onChange={(key) => field.handleChange(key ? String(key) : "")}
                                placeholder="Select year"
                            >
                                <SelectTrigger className={controlClass}>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {yearOptions.map((option) => (
                                        <SelectItem key={option.value} id={String(option.value)} textValue={String(option.label)}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {field.state.meta.isTouched && (
                                <FieldError errors={field.state.meta.errors} />
                            )}
                        </Field>
                    )}
                </form.Field>

                <form.Field name="academicSession">
                    {(field: any) => (
                        <Field className="gap-2">
                            <FieldLabel className={labelClass}>Academic Session <RequiredMark /></FieldLabel>
                            <Select
                                value={field.state.value || null}
                                onChange={(key) => field.handleChange(key ? String(key) : "")}
                                placeholder="Select academic session"
                            >
                                <SelectTrigger className={controlClass}>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {academicSessionOptions.map((option) => (
                                        <SelectItem key={option.value} id={String(option.value)} textValue={String(option.label)}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {field.state.meta.isTouched && (
                                <FieldError errors={field.state.meta.errors} />
                            )}
                        </Field>
                    )}
                </form.Field>

                <form.Field name="name">
                    {(field: any) => (
                        <Field className="gap-2">
                            <FieldLabel className={labelClass}>Term Name <RequiredMark /></FieldLabel>
                            <Select
                                value={field.state.value || null}
                                onChange={(key) => {
                                    const name = key ? String(key) : "";
                                    field.handleChange(name);
                                    const no = termNameToNo[name];
                                    if (no) form.setFieldValue("termNo", no);
                                }}
                                placeholder="Select term name"
                            >
                                <SelectTrigger className={controlClass}>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {termNames.map((option) => (
                                        <SelectItem key={option.value} id={option.value} textValue={option.label}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {field.state.meta.isTouched ? (
                                <FieldError errors={field.state.meta.errors} />
                            ) : (
                                <Hint>Shown to students and teachers.</Hint>
                            )}
                        </Field>
                    )}
                </form.Field>

                <form.Field name="termNo">
                    {(field: any) => (
                        <Field className="gap-2">
                            <FieldLabel className={labelClass}>Term Number <RequiredMark /></FieldLabel>
                            <Select
                                value={field.state.value || null}
                                onChange={(key) => field.handleChange(key ? String(key) : "")}
                                placeholder="Select term number"
                            >
                                <SelectTrigger className={controlClass}>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {termNumbers.map((option) => (
                                        <SelectItem key={option.value} id={option.value} textValue={option.label}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {field.state.meta.isTouched ? (
                                <FieldError errors={field.state.meta.errors} />
                            ) : (
                                <Hint>Sequence of the term within the year (1 or 2).</Hint>
                            )}
                        </Field>
                    )}
                </form.Field>
            </Section>

            {/* ───────── Schedule ───────── */}
            <Section
                icon={CalendarDays}
                title="Term schedule"
                description="When classes start and finish, and when students can register."
            >
                <form.Field name="startDate">
                    {(field: any) => (
                        <Field className="gap-2">
                            <FieldLabel htmlFor="startDate" className={labelClass}>Start Date <RequiredMark /></FieldLabel>
                            <DatePicker
                                id="startDate"
                                value={field.state.value}
                                onChange={(v: unknown) => field.handleChange(toDateString(v))}
                                onBlur={field.handleBlur}
                                placeholder="Select start date"
                                invalid={field.state.meta.isTouched && field.state.meta.errors?.length > 0}
                            />
                            {field.state.meta.isTouched && (
                                <FieldError errors={field.state.meta.errors} />
                            )}
                        </Field>
                    )}
                </form.Field>

                <form.Field name="endDate">
                    {(field: any) => (
                        <Field className="gap-2">
                            <FieldLabel htmlFor="endDate" className={labelClass}>End Date <Optional /></FieldLabel>
                            <form.Subscribe selector={(s: any) => s.values.startDate}>
                                {(startDate: string) => (
                                    <DatePicker
                                        id="endDate"
                                        align="right"
                                        min={startDate || undefined}
                                        value={field.state.value}
                                        onChange={(v: unknown) => field.handleChange(toDateString(v))}
                                        onBlur={field.handleBlur}
                                        placeholder="Select end date"
                                    />
                                )}
                            </form.Subscribe>
                        </Field>
                    )}
                </form.Field>

                <form.Field name="registrationStart">
                    {(field: any) => (
                        <Field className="gap-2">
                            <FieldLabel htmlFor="registrationStart" className={labelClass}>Registration Start <Optional /></FieldLabel>
                            <DatePicker
                                id="registrationStart"
                                value={field.state.value}
                                onChange={(v: unknown) => field.handleChange(toDateString(v))}
                                onBlur={field.handleBlur}
                                placeholder="Select date"
                            />
                        </Field>
                    )}
                </form.Field>

                <form.Field name="registrationEnd">
                    {(field: any) => (
                        <Field className="gap-2">
                            <FieldLabel htmlFor="registrationEnd" className={labelClass}>Registration End <Optional /></FieldLabel>
                            <form.Subscribe selector={(s: any) => s.values.registrationStart}>
                                {(registrationStart: string) => (
                                    <DatePicker
                                        id="registrationEnd"
                                        align="right"
                                        min={registrationStart || undefined}
                                        value={field.state.value}
                                        onChange={(v: unknown) => field.handleChange(toDateString(v))}
                                        onBlur={field.handleBlur}
                                        placeholder="Select date"
                                    />
                                )}
                            </form.Subscribe>
                        </Field>
                    )}
                </form.Field>
            </Section>

            {/* ───────── Status ───────── */}
            <Section
                icon={Flag}
                title="Status"
                description="Control where this term is in its lifecycle."
            >
                <form.Field name="status">
                    {(field: any) => (
                        <Field className="gap-2.5 sm:col-span-2">
                            <span id="term-status-label" className={labelClass}>Term Status</span>
                            <StatusPicker
                                value={field.state.value ?? ""}
                                onChange={(v) => field.handleChange(v)}
                            />
                            {field.state.meta.isTouched && (
                                <FieldError errors={field.state.meta.errors} />
                            )}
                        </Field>
                    )}
                </form.Field>

                <form.Field name="isCurrent">
                    {(field: any) => (
                        <Field className="sm:col-span-2">
                            <CurrentTermSwitch
                                checked={!!field.state.value}
                                onChange={(v) => field.handleChange(v)}
                            />
                        </Field>
                    )}
                </form.Field>
            </Section>
        </div>
    );
}