"use client";

import { Building2, X } from "lucide-react";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type { IRegistrationTerm } from "@/types/term.types";

type FilterKey = "academicYear" | "academicTerm" | "academicRegTerm";

interface TermRegistrationFiltersProps {
    academicYear: string;
    /** The selected term's id (termId). Shown to the user as its academic session. */
    academicTerm: string;
    /** 1st Term / 2nd Term / Short Term */
    academicRegTerm: string;
    discipline: string;
    terms: IRegistrationTerm[];
    isLoadingTerms: boolean;
    onChange: (key: FilterKey, value: string) => void;
}

const ACADEMIC_YEAR_OPTIONS = [
    { id: "1st Year", label: "1st Year" },
    { id: "2nd Year", label: "2nd Year" },
    { id: "3rd Year", label: "3rd Year" },
    { id: "4th Year", label: "4th Year" },
];

const REGISTRATION_TERM_OPTIONS = [
    { id: "1st Term", label: "1st Term" },
    { id: "2nd Term", label: "2nd Term" },
    { id: "Short Term", label: "Short Term" },
];

const TRIGGER_CLASS =
    "h-auto min-h-10 w-full py-2 pr-16 text-left [&>span]:line-clamp-none [&>span]:whitespace-normal [&>span]:break-words";

function FieldLabel({ children }: { children: React.ReactNode }) {
    return (
        <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
            {children} <span className="text-red-500">*</span>
        </p>
    );
}

function FilterSelect({
    label,
    ariaLabel,
    placeholder,
    value,
    options,
    disabled,
    onSelect,
}: {
    label: string;
    ariaLabel: string;
    placeholder: string;
    value: string;
    options: { id: string; label: string }[];
    disabled?: boolean;
    onSelect: (value: string) => void;
}) {
    return (
        <div className="space-y-2">
            <FieldLabel>{label}</FieldLabel>

            <div className="relative">
                <Select
                    aria-label={ariaLabel}
                    value={value || null}
                    onChange={(key) => onSelect(key ? String(key) : "")}
                    isDisabled={disabled}
                    placeholder={placeholder}
                >
                    <SelectTrigger className={TRIGGER_CLASS}>
                        <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                        {options.map((option) => (
                            <SelectItem
                                key={option.id}
                                id={option.id}
                                textValue={option.label}
                            >
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {value && !disabled && (
                    <button
                        type="button"
                        aria-label={`Clear ${ariaLabel}`}
                        title={`Clear ${ariaLabel}`}
                        onClick={() => onSelect("")}
                        className="absolute right-9 top-1/2 z-10 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                        <X className="size-3.5" />
                    </button>
                )}
            </div>
        </div>
    );
}

export default function TermRegistrationFilters({
    academicYear,
    academicTerm,
    academicRegTerm,
    discipline,
    terms,
    isLoadingTerms,
    onChange,
}: TermRegistrationFiltersProps) {
    // Label = academic session. If two terms share a session, add the term
    // name so the options can still be told apart.
    const sessionOptions = terms.map((term) => {
        const sharesSession =
            terms.filter((t) => t.academicSession === term.academicSession)
                .length > 1;

        return {
            id: term.id,
            label: sharesSession
                ? `${term.academicSession} (${term.name})`
                : term.academicSession,
        };
    });

    const noTerms = !isLoadingTerms && terms.length === 0;

    return (
        <div className="grid gap-5 md:grid-cols-2">
            {/* Discipline (read-only) */}
            <div className="space-y-2 md:col-span-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Discipline
                </p>
                <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                    <Building2 className="size-4 shrink-0 text-[#00AEEF]" />
                    <span className="break-words text-sm font-bold text-[#075477]">
                        {discipline}
                    </span>
                </div>
            </div>

            <FilterSelect
                label="Academic Year"
                ariaLabel="academic year"
                placeholder="Select an academic year"
                value={academicYear}
                options={ACADEMIC_YEAR_OPTIONS}
                onSelect={(value) => onChange("academicYear", value)}
            />

            <FilterSelect
                label="Registration Term"
                ariaLabel="registration term"
                placeholder="Select a term"
                value={academicRegTerm}
                options={REGISTRATION_TERM_OPTIONS}
                onSelect={(value) => onChange("academicRegTerm", value)}
            />

            <div className="md:col-span-2">
                <FilterSelect
                    label="Academic Session"
                    ariaLabel="academic session"
                    placeholder={
                        isLoadingTerms
                            ? "Loading sessions..."
                            : noTerms
                                ? "No sessions available"
                                : "Select an academic session"
                    }
                    value={academicTerm}
                    options={sessionOptions}
                    disabled={isLoadingTerms || noTerms}
                    onSelect={(value) => onChange("academicTerm", value)}
                />
            </div>
        </div>
    );
}