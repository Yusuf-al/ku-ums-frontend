"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useForm } from "@tanstack/react-form";
import { ofetch } from "ofetch";
import { toast } from "sonner";
import {
    AlertCircle,
    BadgeCheck,
    Briefcase,
    Building2,
    CalendarDays,
    ChevronDown,
    ClipboardCheck,
    GraduationCap,
    Loader2,
    MapPin,
    UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { useCreateTeacher } from "@/hooks/teacher.hook";
import { useDisciplines } from "@/hooks/discipline.hooks";

import type { ICreateTeacher } from "@/types/teacher.types";

import { createTeacherValidationSchema } from "../../_components/teachers/teacher.validation";
import TeacherReviewDialog from "./teacher-review-dialog";
import { clearAllDrafts } from "@/lib/storage";
import { useRouter } from "next/navigation";

// --------------------------------------------------
// Types
// --------------------------------------------------

interface TeacherProfileFormProps {
    userId: string;
}

interface DistrictApiItem {
    district?: string;
    name?: string;
}

interface DistrictDetail {
    upazillas?: string[];
}

interface DistrictDetailResponse {
    data?: DistrictDetail[] | DistrictDetail;
}

interface Discipline {
    id: string;
    name: string;
    school?: {
        id: string;
        name: string;
    };
}

// --------------------------------------------------
// Constants
// --------------------------------------------------

const selectClass =
    "flex h-10 w-full appearance-none rounded-md border border-input bg-background px-3 py-2 pr-9 text-sm shadow-xs transition-colors " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:border-primary " +
    "disabled:cursor-not-allowed disabled:bg-muted/50 disabled:opacity-60";

export const initialTeacherFormData: ICreateTeacher = {
    userId: "",
    schoolId: "",
    disciplineId: "",
    designation: "",
    joiningDate: "",
    officeLocation: "",
    fatherName: "",
    motherName: "",
    dateOfBirth: "",
    district: "",
    upazilla: "",
    address: "",
};

export const DESIGNATIONS = [
    { value: "PROFESSOR", label: "Professor" },
    { value: "ASSOCIATE_PROFESSOR", label: "Associate Professor" },
    { value: "ASSISTANT_PROFESSOR", label: "Assistant Professor" },
    { value: "LECTURER", label: "Lecturer" },
    { value: "GUEST_LECTURER", label: "Guest Lecturer" },
];

// --------------------------------------------------
// Component
// --------------------------------------------------

export default function TeacherProfileForm({
    userId,
}: TeacherProfileFormProps) {
    const latestDistrict = useRef("");

    const [districts, setDistricts] = useState<string[]>([]);
    const [upazillas, setUpazillas] = useState<string[]>([]);

    const [loadingDistricts, setLoadingDistricts] = useState(false);
    const [loadingUpazillas, setLoadingUpazillas] = useState(false);

    const [reviewOpen, setReviewOpen] = useState(false);
    const router = useRouter()

    // --------------------------------------------------
    // API Hooks
    // --------------------------------------------------

    const { mutateAsync: createTeacher, isPending } = useCreateTeacher();

    const { data: disciplineResponse, isPending: disciplinesLoading } =
        useDisciplines();

    const disciplines: Discipline[] = disciplineResponse?.data ?? [];

    // --------------------------------------------------
    // TanStack Form
    // --------------------------------------------------

    const form = useForm({
        defaultValues: {
            ...initialTeacherFormData,
            userId,
        },

        validators: {
            onSubmit: createTeacherValidationSchema,
        },

        onSubmit: async () => {
            setReviewOpen(true);
        },
    });

    // --------------------------------------------------
    // District API
    // --------------------------------------------------

    useEffect(() => {
        let cancelled = false;

        async function loadDistricts() {
            setLoadingDistricts(true);

            try {
                const response = await ofetch<
                    DistrictApiItem[] | { data?: DistrictApiItem[] }
                >("https://bdapis.com/api/v1.2/districts");

                const items = Array.isArray(response)
                    ? response
                    : response.data ?? [];

                const names = items
                    .map((item) => item.district ?? item.name ?? "")
                    .filter(Boolean)
                    .sort((a, b) => a.localeCompare(b));

                if (!cancelled) {
                    setDistricts(names);
                }
            } catch (error) {
                console.error("District loading error:", error);

                if (!cancelled) {
                    toast.error("Could not load districts.");
                }
            } finally {
                if (!cancelled) {
                    setLoadingDistricts(false);
                }
            }
        }

        void loadDistricts();

        return () => {
            cancelled = true;
        };
    }, []);

    // --------------------------------------------------
    // Upazila API
    // --------------------------------------------------

    async function loadUpazillas(district: string) {
        latestDistrict.current = district;

        if (!district) {
            setUpazillas([]);
            setLoadingUpazillas(false);
            return;
        }

        setLoadingUpazillas(true);

        try {
            const response = await ofetch<DistrictDetailResponse>(
                `https://bdapis.com/api/v1.2/district/${encodeURIComponent(
                    district.toLowerCase()
                )}`
            );

            // Prevent outdated responses from updating the state
            if (latestDistrict.current !== district) return;

            const detail = Array.isArray(response.data)
                ? response.data[0]
                : response.data;

            setUpazillas(
                [...(detail?.upazillas ?? [])].sort((a, b) =>
                    a.localeCompare(b)
                )
            );
        } catch (error) {
            console.error("Upazila loading error:", error);

            if (latestDistrict.current === district) {
                setUpazillas([]);
                toast.error("Could not load upazilas.");
            }
        } finally {
            if (latestDistrict.current === district) {
                setLoadingUpazillas(false);
            }
        }
    }

    // --------------------------------------------------
    // Discipline & School Selection
    // --------------------------------------------------

    const handleDisciplineChange = (disciplineId: string) => {
        const selectedDiscipline = disciplines.find(
            (discipline) => discipline.id === disciplineId
        );

        form.setFieldValue("disciplineId", disciplineId);

        // Automatically populate schoolId from selected discipline
        form.setFieldValue("schoolId", selectedDiscipline?.school?.id ?? "");
    };

    const selectedDiscipline = disciplines.find(
        (discipline) => discipline.id === form.state.values.disciplineId
    );
    const selectedSchool = selectedDiscipline?.school;

    // --------------------------------------------------
    // Submit
    // --------------------------------------------------

    const handleConfirmSubmit = async () => {
        try {
            const payload = {
                ...form.state.values,
                userId,
            };

            await createTeacher(payload);

            toast.success("Teacher profile created successfully.");

            setReviewOpen(false);

            form.reset();
            clearAllDrafts();

            setUpazillas([]);

            latestDistrict.current = "";
            router.push('/staff/dashboard/teachers')
        } catch (error) {
            console.error("Teacher creation error:", error);

            toast.error("Failed to create teacher profile.");
        }
    };

    // --------------------------------------------------
    // Render
    // --------------------------------------------------

    return (
        <>
            <form
                className="mx-auto w-full max-w-4xl space-y-6"
                noValidate
                onSubmit={(event) => {
                    event.preventDefault();
                    event.stopPropagation();

                    void form.handleSubmit();
                }}
            >
                {/* Header */}
                <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-6">
                    <div className="flex items-start gap-4">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                            <GraduationCap className="size-6" />
                        </div>

                        <div className="space-y-1">
                            <h2 className="text-2xl font-bold tracking-tight">
                                Teacher Profile
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Add professional, personal and address details.
                                You&apos;ll get a chance to review everything
                                before it&apos;s saved.
                            </p>
                        </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2 text-xs">
                        {["Professional", "Personal", "Address"].map(
                            (label, index) => (
                                <span
                                    key={label}
                                    className="inline-flex items-center gap-1.5 rounded-full border bg-background/70 px-3 py-1 font-medium text-muted-foreground backdrop-blur"
                                >
                                    <span className="flex size-4 items-center justify-center rounded-full bg-primary/15 text-[10px] font-semibold text-primary">
                                        {index + 1}
                                    </span>
                                    {label}
                                </span>
                            )
                        )}
                    </div>
                </div>

                {/* ==========================================
                    Professional Information
                ========================================== */}

                <FormSection
                    icon={<Briefcase className="size-5" />}
                    title="Professional Information"
                    description="Select the discipline and designation. The school is filled in automatically."
                >
                    {/* Discipline */}
                    <form.Field name="disciplineId">
                        {(field) => (
                            <FieldWrapper
                                id="disciplineId"
                                label="Discipline"
                                required
                                errors={field.state.meta.errors}
                            >
                                <SelectShell>
                                    <select
                                        id="disciplineId"
                                        className={selectClass}
                                        value={field.state.value}
                                        disabled={disciplinesLoading}
                                        aria-invalid={
                                            field.state.meta.errors.length > 0
                                        }
                                        onBlur={field.handleBlur}
                                        onChange={(event) =>
                                            handleDisciplineChange(
                                                event.target.value
                                            )
                                        }
                                    >
                                        <option value="">
                                            {disciplinesLoading
                                                ? "Loading disciplines..."
                                                : "Select discipline"}
                                        </option>

                                        {disciplines.map((discipline) => (
                                            <option
                                                key={discipline.id}
                                                value={discipline.id}
                                            >
                                                {discipline.name}
                                            </option>
                                        ))}
                                    </select>
                                </SelectShell>
                            </FieldWrapper>
                        )}
                    </form.Field>

                    {/* School - Automatically Selected */}
                    <form.Field name="schoolId">
                        {(field) => (
                            <FieldWrapper
                                id="schoolId"
                                label="School"
                                hint="Auto-selected from discipline"
                                errors={field.state.meta.errors}
                            >
                                <div
                                    id="schoolId"
                                    className={`flex h-10 items-center gap-2 rounded-md border border-dashed px-3 text-sm ${selectedSchool
                                        ? "border-primary/30 bg-primary/5 font-medium text-foreground"
                                        : "bg-muted/40 text-muted-foreground"
                                        }`}
                                >
                                    <Building2 className="size-4 shrink-0 text-muted-foreground" />
                                    <span className="truncate">
                                        {selectedSchool?.name ??
                                            "Select a discipline first"}
                                    </span>
                                    {selectedSchool && (
                                        <BadgeCheck className="ml-auto size-4 shrink-0 text-primary" />
                                    )}
                                </div>
                            </FieldWrapper>
                        )}
                    </form.Field>

                    {/* Designation */}
                    <form.Field name="designation">
                        {(field) => (
                            <FieldWrapper
                                id="designation"
                                label="Designation"
                                required
                                errors={field.state.meta.errors}
                            >
                                <SelectShell>
                                    <select
                                        id="designation"
                                        className={selectClass}
                                        value={field.state.value}
                                        aria-invalid={
                                            field.state.meta.errors.length > 0
                                        }
                                        onBlur={field.handleBlur}
                                        onChange={(event) =>
                                            field.handleChange(
                                                event.target.value
                                            )
                                        }
                                    >
                                        <option value="">
                                            Select designation
                                        </option>

                                        {DESIGNATIONS.map((designation) => (
                                            <option
                                                key={designation.value}
                                                value={designation.value}
                                            >
                                                {designation.label}
                                            </option>
                                        ))}
                                    </select>
                                </SelectShell>
                            </FieldWrapper>
                        )}
                    </form.Field>

                    {/* Joining Date */}
                    <form.Field name="joiningDate">
                        {(field) => (
                            <FieldWrapper
                                id="joiningDate"
                                label="Joining Date"
                                required
                                errors={field.state.meta.errors}
                            >
                                <IconInput icon={<CalendarDays className="size-4" />}>
                                    <Input
                                        id="joiningDate"
                                        type="date"
                                        className="pl-9"
                                        // value={field.state.value ?? ""}
                                        aria-invalid={
                                            field.state.meta.errors.length > 0
                                        }
                                        onBlur={field.handleBlur}
                                        onChange={(event) =>
                                            field.handleChange(
                                                event.target.value
                                            )
                                        }
                                    />
                                </IconInput>
                            </FieldWrapper>
                        )}
                    </form.Field>

                    {/* Office Location */}
                    <form.Field name="officeLocation">
                        {(field) => (
                            <FieldWrapper
                                id="officeLocation"
                                label="Office Location"
                                className="sm:col-span-2"
                                errors={field.state.meta.errors}
                            >
                                <IconInput icon={<MapPin className="size-4" />}>
                                    <Input
                                        id="officeLocation"
                                        className="pl-9"
                                        placeholder="e.g. Building 2, Room 304"
                                        value={field.state.value ?? ""}
                                        aria-invalid={
                                            field.state.meta.errors.length > 0
                                        }
                                        onBlur={field.handleBlur}
                                        onChange={(event) =>
                                            field.handleChange(
                                                event.target.value
                                            )
                                        }
                                    />
                                </IconInput>
                            </FieldWrapper>
                        )}
                    </form.Field>
                </FormSection>

                {/* ==========================================
                    Personal Information
                ========================================== */}

                <FormSection
                    icon={<UserRound className="size-5" />}
                    title="Personal Information"
                    description="Family details and date of birth."
                >
                    {/* Father's Name */}
                    <form.Field name="fatherName">
                        {(field) => (
                            <FieldWrapper
                                id="fatherName"
                                label="Father's Name"
                                required
                                errors={field.state.meta.errors}
                            >
                                <Input
                                    id="fatherName"
                                    placeholder="Enter father's name"
                                    value={field.state.value}
                                    aria-invalid={
                                        field.state.meta.errors.length > 0
                                    }
                                    onBlur={field.handleBlur}
                                    onChange={(event) =>
                                        field.handleChange(event.target.value)
                                    }
                                />
                            </FieldWrapper>
                        )}
                    </form.Field>

                    {/* Mother's Name */}
                    <form.Field name="motherName">
                        {(field) => (
                            <FieldWrapper
                                id="motherName"
                                label="Mother's Name"
                                required
                                errors={field.state.meta.errors}
                            >
                                <Input
                                    id="motherName"
                                    placeholder="Enter mother's name"
                                    value={field.state.value}
                                    aria-invalid={
                                        field.state.meta.errors.length > 0
                                    }
                                    onBlur={field.handleBlur}
                                    onChange={(event) =>
                                        field.handleChange(event.target.value)
                                    }
                                />
                            </FieldWrapper>
                        )}
                    </form.Field>

                    {/* Date of Birth */}
                    <form.Field name="dateOfBirth">
                        {(field) => (
                            <FieldWrapper
                                id="dateOfBirth"
                                label="Date of Birth"
                                required
                                errors={field.state.meta.errors}
                            >
                                <IconInput icon={<CalendarDays className="size-4" />}>
                                    <Input
                                        id="dateOfBirth"
                                        type="date"
                                        className="pl-9"
                                        max={new Date()
                                            .toISOString()
                                            .slice(0, 10)}
                                        //value={field.state.value ?? ""}
                                        aria-invalid={
                                            field.state.meta.errors.length > 0
                                        }
                                        onBlur={field.handleBlur}
                                        onChange={(event) =>
                                            field.handleChange(
                                                event.target.value
                                            )
                                        }
                                    />
                                </IconInput>
                            </FieldWrapper>
                        )}
                    </form.Field>
                </FormSection>

                {/* ==========================================
                    Address Information
                ========================================== */}

                <FormSection
                    icon={<MapPin className="size-5" />}
                    title="Address Information"
                    description="Choose the district first, then the matching upazila."
                >
                    {/* District */}
                    <form.Field name="district">
                        {(field) => (
                            <FieldWrapper
                                id="district"
                                label="District"
                                required
                                errors={field.state.meta.errors}
                            >
                                <SelectShell loading={loadingDistricts}>
                                    <select
                                        id="district"
                                        className={selectClass}
                                        value={field.state.value}
                                        disabled={loadingDistricts}
                                        aria-invalid={
                                            field.state.meta.errors.length > 0
                                        }
                                        onBlur={field.handleBlur}
                                        onChange={(event) => {
                                            const district =
                                                event.target.value;

                                            field.handleChange(district);
                                            form.setFieldValue("upazilla", "");
                                            setUpazillas([]);

                                            void loadUpazillas(district);
                                        }}
                                    >
                                        <option value="">
                                            {loadingDistricts
                                                ? "Loading districts..."
                                                : "Select district"}
                                        </option>

                                        {districts.map((district) => (
                                            <option
                                                key={district}
                                                value={district}
                                            >
                                                {district}
                                            </option>
                                        ))}
                                    </select>
                                </SelectShell>
                            </FieldWrapper>
                        )}
                    </form.Field>

                    {/* Upazila */}
                    <form.Field name="upazilla">
                        {(field) => (
                            <FieldWrapper
                                id="upazilla"
                                label="Upazila"
                                required
                                hint={
                                    !form.state.values.district
                                        ? "Select a district first"
                                        : undefined
                                }
                                errors={field.state.meta.errors}
                            >
                                <SelectShell loading={loadingUpazillas}>
                                    <select
                                        id="upazilla"
                                        className={selectClass}
                                        value={field.state.value}
                                        disabled={
                                            !form.state.values.district ||
                                            loadingUpazillas
                                        }
                                        aria-invalid={
                                            field.state.meta.errors.length > 0
                                        }
                                        onBlur={field.handleBlur}
                                        onChange={(event) =>
                                            field.handleChange(
                                                event.target.value
                                            )
                                        }
                                    >
                                        <option value="">
                                            {loadingUpazillas
                                                ? "Loading upazilas..."
                                                : "Select upazila"}
                                        </option>

                                        {upazillas.map((upazilla) => (
                                            <option
                                                key={upazilla}
                                                value={upazilla}
                                            >
                                                {upazilla}
                                            </option>
                                        ))}
                                    </select>
                                </SelectShell>
                            </FieldWrapper>
                        )}
                    </form.Field>

                    {/* Full Address */}
                    <form.Field name="address">
                        {(field) => (
                            <FieldWrapper
                                id="address"
                                label="Full Address"
                                className="sm:col-span-2"
                                errors={field.state.meta.errors}
                            >
                                <Textarea
                                    id="address"
                                    placeholder="Village/area, road, house number, etc."
                                    rows={3}
                                    className="resize-none"
                                    value={field.state.value ?? ""}
                                    aria-invalid={
                                        field.state.meta.errors.length > 0
                                    }
                                    onBlur={field.handleBlur}
                                    onChange={(event) =>
                                        field.handleChange(event.target.value)
                                    }
                                />
                            </FieldWrapper>
                        )}
                    </form.Field>
                </FormSection>

                {/* ==========================================
                    Submit
                ========================================== */}

                <div className="sticky bottom-4 z-10 flex flex-col items-stretch justify-between gap-3 rounded-xl border bg-background/90 p-4 shadow-lg backdrop-blur sm:flex-row sm:items-center">
                    <p className="text-sm text-muted-foreground">
                        Fields marked with{" "}
                        <span className="font-semibold text-destructive">*</span>{" "}
                        are required.
                    </p>

                    <Button
                        type="submit"
                        isDisabled={isPending || disciplinesLoading}
                        className="sm:min-w-44"
                    >
                        {isPending ? (
                            <Loader2 className="mr-2 size-4 animate-spin" />
                        ) : (
                            <ClipboardCheck className="mr-2 size-4" />
                        )}
                        Review &amp; Submit
                    </Button>
                </div>
            </form>

            {/* Review Dialog */}
            <TeacherReviewDialog
                open={reviewOpen}
                onOpenChange={setReviewOpen}
                teacher={form.state.values}
                disciplineName={selectedDiscipline?.name}
                schoolName={selectedSchool?.name}
                isLoading={isPending}
                onConfirm={handleConfirmSubmit}
            />
        </>
    );
}

// --------------------------------------------------
// UI helpers
// --------------------------------------------------

function FormSection({
    icon,
    title,
    description,
    children,
}: {
    icon: ReactNode;
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
            <div className="flex items-center gap-3 border-b bg-muted/30 px-6 py-4">
                <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    {icon}
                </div>
                <div>
                    <h3 className="text-base font-semibold leading-tight">
                        {title}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                        {description}
                    </p>
                </div>
            </div>

            <div className="grid gap-x-5 gap-y-5 p-6 sm:grid-cols-2">
                {children}
            </div>
        </section>
    );
}

function FieldWrapper({
    id,
    label,
    required,
    hint,
    errors,
    className,
    children,
}: {
    id: string;
    label: string;
    required?: boolean;
    hint?: string;
    errors: unknown[];
    className?: string;
    children: ReactNode;
}) {
    return (
        <div className={`space-y-1.5 ${className ?? ""}`}>
            <div className="flex items-center justify-between">
                <Label htmlFor={id} className="text-sm font-medium">
                    {label}
                    {required && (
                        <span className="ml-0.5 text-destructive">*</span>
                    )}
                </Label>

                {hint && (
                    <span className="text-xs text-muted-foreground">
                        {hint}
                    </span>
                )}
            </div>

            {children}

            <FieldError errors={errors} />
        </div>
    );
}

function SelectShell({
    children,
    loading,
}: {
    children: ReactNode;
    loading?: boolean;
}) {
    return (
        <div className="relative">
            {children}
            {loading ? (
                <Loader2 className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
            ) : (
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            )}
        </div>
    );
}

function IconInput({
    icon,
    children,
}: {
    icon: ReactNode;
    children: ReactNode;
}) {
    return (
        <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                {icon}
            </span>
            {children}
        </div>
    );
}

// --------------------------------------------------
// Field Error Component
// --------------------------------------------------

function FieldError({ errors }: { errors: unknown[] }) {
    if (!errors.length) return null;

    const message = errors
        .map((error) =>
            typeof error === "string"
                ? error
                : (error as { message?: string })?.message
        )
        .filter(Boolean)
        .join(", ");

    if (!message) return null;

    return (
        <p className="flex items-center gap-1.5 text-xs font-medium text-destructive">
            <AlertCircle className="size-3.5 shrink-0" />
            {message}
        </p>
    );
}