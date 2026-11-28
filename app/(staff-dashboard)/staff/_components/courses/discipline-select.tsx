
"use client";

import {
    Field,
    FieldError,
    FieldLabel,
} from "@/components/ui/field";

interface Discipline {
    id: string;
    name: string;
    code: string;
}

interface DisciplineSelectProps {
    value: string;
    disciplines: Discipline[];
    loading: boolean;
    invalid: boolean;
    errors: unknown[];
    onChange: (value: string) => void;
    onBlur: () => void;
}

export default function DisciplineSelect({
    value,
    disciplines,
    loading,
    invalid,
    errors,
    onChange,
    onBlur,
}: DisciplineSelectProps) {
    return (
        <Field data-invalid={invalid} className="gap-2">
            <FieldLabel htmlFor="disciplineId">
                Discipline <span className="text-[#F58220]">*</span>
            </FieldLabel>

            <select
                id="disciplineId"
                name="disciplineId"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onBlur={onBlur}
                disabled={loading}
                aria-invalid={invalid}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
                <option value="">
                    {loading ? "Loading disciplines..." : "Select a discipline"}
                </option>

                {disciplines.map((discipline) => (
                    <option key={discipline.id} value={discipline.id}>
                        {discipline.code} — {discipline.name}
                    </option>
                ))}
            </select>

            {invalid && <span>Please select a discipline</span>}
        </Field>
    );
}
