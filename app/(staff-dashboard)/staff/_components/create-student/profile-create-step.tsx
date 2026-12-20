"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "@tanstack/react-form";
import { ofetch } from "ofetch";
import { ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDisciplines } from "@/hooks/discipline.hooks";

import { initialStudentFormData } from "./student-form.defaults";
import type { IStudentProfileInput } from "@/types/student.type";
import { loadProfileDraft, saveProfileDraft } from "@/lib/storage";
import {
    createStudentProfileValidationSchema,
} from "./validation";



interface DistrictApiItem {
    district?: string;
    name?: string;
}

interface DistrictDetail {
    district?: string;
    upazillas?: string[];
}

interface DistrictDetailResponse {
    data?: DistrictDetail[] | DistrictDetail;
}

interface ApiResponse<T> {
    data?: T;
}

const currentYear = new Date().getFullYear();

const admissionSessionOptions = [
    `${currentYear - 1}-${currentYear}`,
    `${currentYear}-${currentYear + 1}`,
    `${currentYear + 1}-${currentYear + 2}`,
];

const passingYearOptions = Array.from({ length: 4 }, (_, i) => currentYear - i);

const EDUCATION_BOARDS = [
    "Dhaka",
    "Cumilla",
    "Chattogram",
    "Rajshahi",
    "Jashore",
    "Barishal",
    "Sylhet",
    "Dinajpur",
    "Mymensingh",
    "Madrasah",
    "Technical",
    "Other",
];

const selectClass =
    "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm";

export default function ProfileCreateStep({
    onNext,
    onBack,
}: {
    onNext: () => void;
    onBack: () => void;
}) {
    const latestDistrict = useRef("");
    const [districts, setDistricts] = useState<string[]>([]);
    const [upazillas, setUpazillas] = useState<string[]>([]);
    const [loadingDistricts, setLoadingDistricts] = useState(false);
    const [loadingUpazillas, setLoadingUpazillas] = useState(false);


    const [saved, setSaved] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");

    const { data: disciplineResponse, isPending: disciplinesLoading } = useDisciplines();
    const disciplines = disciplineResponse?.data ?? [];

    const form = useForm({
        defaultValues: { ...initialStudentFormData, ...loadProfileDraft() },

        validators: {
            onSubmit: createStudentProfileValidationSchema,
        },

        onSubmit: async ({ value }) => {
            const studentProfileData: IStudentProfileInput = {
                admissionSession: value.admissionSession,
                discipline: value.discipline,
                fatherName: value.fatherName,
                motherName: value.motherName,
                district: value.district,
                upazilla: value.upazilla,
                address: value.address,
                dateOfBirth: value.dateOfBirth,
                admissionDate: value.admissionDate,

                pastAcademicProfile: value.pastAcademicProfile.map((profile) => ({
                    examName: profile.examName,
                    passingYear: profile.passingYear,
                    gpa: profile.gpa,
                    board: profile.board,
                })),
            };

            try {
                saveProfileDraft(studentProfileData);
                setSaved(true);
                onNext();
            } catch {
                setSaved(false);
                setStatusMessage("Unable to save the draft in this browser.");
            }
        },
    });

    // Load districts.
    useEffect(() => {
        let cancelled = false;

        async function loadDistricts() {
            setLoadingDistricts(true);

            try {
                const response = await ofetch<
                    ApiResponse<DistrictApiItem[]> | DistrictApiItem[]
                >("https://bdapis.com/api/v1.2/districts");

                const items = Array.isArray(response) ? response : response.data ?? [];

                const names = items
                    .map((item) => item.district ?? item.name ?? "")
                    .filter(Boolean)
                    .sort((a, b) => a.localeCompare(b));

                if (!cancelled) {
                    setDistricts(names);
                }
            } catch {
                if (!cancelled) {
                    setStatusMessage(
                        "Could not load districts. Please refresh and try again.",
                    );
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

    useEffect(() => {
        const saved = form.getFieldValue("district");
        if (saved) void loadUpazillas(saved);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    async function loadUpazillas(district: string) {
        latestDistrict.current = district;

        if (!district) {
            setUpazillas([]);
            return;
        }

        setLoadingUpazillas(true);
        try {
            const response = await ofetch<DistrictDetailResponse>(
                `https://bdapis.com/api/v1.2/district/${encodeURIComponent(district.toLowerCase())}`,
            );

            // Ignore stale responses if the user picked another district meanwhile.
            if (latestDistrict.current !== district) return;

            const detail = Array.isArray(response.data) ? response.data[0] : response.data;
            setUpazillas(
                [...(detail?.upazillas ?? [])].sort((a, b) => a.localeCompare(b)),
            );
        } catch {
            if (latestDistrict.current === district) {
                setUpazillas([]);
                setStatusMessage("Could not load upazilas for the selected district.");
            }
        } finally {
            if (latestDistrict.current === district) setLoadingUpazillas(false);
        }
    }

    // Reusable academic section. It closes over the inferred form instance.
    function renderAcademicSection(
        index: 0 | 1,
        title: string,
        description: string,
    ) {

        const idPrefix = index === 0 ? "ssc" : "hsc";
        const passingYearName =
            index === 0
                ? ("pastAcademicProfile[0].passingYear" as const)
                : ("pastAcademicProfile[1].passingYear" as const);

        const gpaName =
            index === 0
                ? ("pastAcademicProfile[0].gpa" as const)
                : ("pastAcademicProfile[1].gpa" as const);

        const boardName =
            index === 0
                ? ("pastAcademicProfile[0].board" as const)
                : ("pastAcademicProfile[1].board" as const);

        return (
            <section
                key={title}
                className="space-y-5 rounded-xl border p-5"
            >
                <div>
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <p className="text-sm text-muted-foreground">{description}</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    {/* Passing year */}
                    <form.Field name={passingYearName}>
                        {(field) => (
                            <div className="space-y-2">
                                <Label htmlFor={`${idPrefix}-passingYear`}>Passing year</Label>

                                <select
                                    id={`${idPrefix}-passingYear`}
                                    className={selectClass}
                                    value={field.state.value ? String(field.state.value) : ""}
                                    onBlur={field.handleBlur}
                                    onChange={(event) =>
                                        field.handleChange(
                                            event.target.value ? Number(event.target.value) : 0,
                                        )
                                    }
                                >
                                    <option value="">Select year</option>
                                    {passingYearOptions.map((year) => (
                                        <option key={year} value={year}>
                                            {year}
                                        </option>
                                    ))}
                                </select>

                                {field.state.meta.errors.length > 0 && (
                                    <p className="text-sm text-destructive">
                                        {field.state.meta.errors
                                            .map((error) =>
                                                typeof error === "string" ? error : error?.message,
                                            )
                                            .filter(Boolean)
                                            .join(", ")}
                                    </p>
                                )}
                            </div>
                        )}
                    </form.Field>

                    {/* GPA field: unchanged, but use id={`${idPrefix}-gpa`} and htmlFor to match */}
                    <form.Field name={gpaName}>
                        {(field) => (
                            <div className="space-y-2">
                                <Label htmlFor={`${title}-gpa`}>GPA (out of 5.00)</Label>

                                <Input
                                    id={`${title}-gpa`}
                                    type="number"
                                    min={0}
                                    max={5}
                                    step={0.01}
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(event) =>
                                        field.handleChange(Number(event.target.value))
                                    }
                                />

                                {field.state.meta.errors.length > 0 && (
                                    <p className="text-sm text-destructive">
                                        {field.state.meta.errors
                                            .map((error) =>
                                                typeof error === "string" ? error : error?.message,
                                            )
                                            .filter(Boolean)
                                            .join(", ")}
                                    </p>
                                )}
                            </div>
                        )}
                    </form.Field>
                    {/* Board */}
                    <div className="space-y-2 sm:col-span-2">
                        <form.Field name={boardName}>
                            {(field) => (
                                <>
                                    <Label htmlFor={`${idPrefix}-board`}>Education board</Label>

                                    <select
                                        id={`${idPrefix}-board`}
                                        className={selectClass}
                                        value={field.state.value ?? ""}
                                        onBlur={field.handleBlur}
                                        onChange={(event) => field.handleChange(event.target.value)}
                                    >
                                        <option value="">Select board</option>
                                        {EDUCATION_BOARDS.map((board) => (
                                            <option key={board} value={board}>
                                                {board}
                                            </option>
                                        ))}
                                    </select>

                                    {field.state.meta.errors.length > 0 && (
                                        <p className="text-sm text-destructive">
                                            {field.state.meta.errors
                                                .map((error) =>
                                                    typeof error === "string" ? error : error?.message,
                                                )
                                                .filter(Boolean)
                                                .join(", ")}
                                        </p>
                                    )}
                                </>
                            )}
                        </form.Field>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <form
            className="mx-auto w-full max-w-4xl space-y-8"
            noValidate
            onSubmit={(event) => {
                event.preventDefault();
                event.stopPropagation();
                void form.handleSubmit();
            }}
        >
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                    <ShieldCheck className="h-6 w-6 text-primary" />
                    <h2 className="text-2xl font-bold">Create Student Profile</h2>
                </div>

                <p className="text-sm text-muted-foreground">
                    Enter your personal, admission, and previous academic information.
                </p>
            </div>

            {/* Admission information */}
            <section className="space-y-5 rounded-xl border p-5">
                <div>
                    <h3 className="text-lg font-semibold">Admission Information</h3>
                    <p className="text-sm text-muted-foreground">
                        Select your admission session and academic discipline.
                    </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <form.Field name="admissionSession">
                        {(field) => (
                            <div className="space-y-2">
                                <Label htmlFor="admissionSession">Admission session</Label>

                                <select
                                    id="admissionSession"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(event) =>
                                        field.handleChange(event.target.value)
                                    }
                                >
                                    <option value="">Select session</option>
                                    {admissionSessionOptions.map((session) => (
                                        <option key={session} value={session}>
                                            {session}
                                        </option>
                                    ))}
                                </select>

                                {field.state.meta.errors.length > 0 && (
                                    <p className="text-sm text-destructive">
                                        {field.state.meta.errors
                                            .map((error) =>
                                                typeof error === "string" ? error : error?.message,
                                            )
                                            .filter(Boolean)
                                            .join(", ")}
                                    </p>
                                )}
                            </div>
                        )}
                    </form.Field>

                    <form.Field name="discipline">
                        {(field) => (
                            <div className="space-y-2">
                                <Label htmlFor="discipline">Discipline</Label>

                                <select
                                    id="discipline"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(event) =>
                                        field.handleChange(event.target.value)
                                    }
                                    disabled={disciplinesLoading}
                                >
                                    <option value="">
                                        {disciplinesLoading ? "Loading disciplines..." : "Select discipline"}
                                    </option>

                                    {disciplines.map((discipline: any) => (
                                        <option key={discipline.id} value={discipline.id}>
                                            {discipline.name}
                                        </option>
                                    ))}
                                </select>

                                {field.state.meta.errors.length > 0 && (
                                    <p className="text-sm text-destructive">
                                        {field.state.meta.errors
                                            .map((error) =>
                                                typeof error === "string" ? error : error?.message,
                                            )
                                            .filter(Boolean)
                                            .join(", ")}
                                    </p>
                                )}
                            </div>
                        )}
                    </form.Field>
                </div>
            </section>

            {/* Personal information */}
            <section className="space-y-5 rounded-xl border p-5">
                <div>
                    <h3 className="text-lg font-semibold">Personal Information</h3>
                    <p className="text-sm text-muted-foreground">
                        Provide your family details and date of birth.
                    </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <form.Field name="fatherName">
                        {(field) => (
                            <div className="space-y-2">
                                <Label htmlFor="fatherName">Father&apos;s name</Label>
                                <Input
                                    id="fatherName"
                                    placeholder="Enter father's full name"
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(event) => field.handleChange(event.target.value)}
                                />
                                {field.state.meta.errors.length > 0 && (
                                    <p className="text-sm text-destructive">
                                        {field.state.meta.errors
                                            .map((error) =>
                                                typeof error === "string" ? error : error?.message,
                                            )
                                            .filter(Boolean)
                                            .join(", ")}
                                    </p>
                                )}
                            </div>
                        )}
                    </form.Field>

                    <form.Field name="motherName">
                        {(field) => (
                            <div className="space-y-2">
                                <Label htmlFor="motherName">Mother&apos;s name</Label>
                                <Input
                                    id="motherName"
                                    placeholder="Enter mother's full name"
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(event) => field.handleChange(event.target.value)}
                                />
                                {field.state.meta.errors.length > 0 && (
                                    <p className="text-sm text-destructive">
                                        {field.state.meta.errors
                                            .map((error) =>
                                                typeof error === "string" ? error : error?.message,
                                            )
                                            .filter(Boolean)
                                            .join(", ")}
                                    </p>
                                )}
                            </div>
                        )}
                    </form.Field>

                    <form.Field name="dateOfBirth">
                        {(field) => (
                            <div className="space-y-2">
                                <Label htmlFor="dateOfBirth">Date of birth</Label>
                                <Input
                                    id="dateOfBirth"
                                    type="date"
                                    max={new Date().toISOString().slice(0, 10)}
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(event) => field.handleChange(event.target.value)}
                                />
                                {field.state.meta.errors.length > 0 && (
                                    <p className="text-sm text-destructive">
                                        {field.state.meta.errors
                                            .map((error) =>
                                                typeof error === "string" ? error : error?.message,
                                            )
                                            .filter(Boolean)
                                            .join(", ")}
                                    </p>
                                )}
                            </div>
                        )}
                    </form.Field>

                    <form.Field name="admissionDate">
                        {(field) => (
                            <div className="space-y-2">
                                <Label htmlFor="admissionDate">Admission date</Label>
                                <Input
                                    id="admissionDate"
                                    type="date"
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(event) => field.handleChange(event.target.value)}
                                />
                                {field.state.meta.errors.length > 0 && (
                                    <p className="text-sm text-destructive">
                                        {field.state.meta.errors
                                            .map((error) =>
                                                typeof error === "string" ? error : error?.message,
                                            )
                                            .filter(Boolean)
                                            .join(", ")}
                                    </p>
                                )}
                            </div>
                        )}
                    </form.Field>
                </div>
            </section>

            {/* Address information */}
            <section className="space-y-5 rounded-xl border p-5">
                <div>
                    <h3 className="text-lg font-semibold">Address Information</h3>
                    <p className="text-sm text-muted-foreground">
                        Select your district first, then choose your upazila.
                    </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <form.Field name="district">
                        {(field) => (
                            <div className="space-y-2">
                                <Label htmlFor="district">District</Label>

                                <select
                                    id="district"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={field.state.value}
                                    disabled={loadingDistricts}
                                    onBlur={field.handleBlur}
                                    onChange={(event) => {
                                        const district = event.target.value;
                                        field.handleChange(district);
                                        form.setFieldValue("upazilla", "");
                                        setUpazillas([]);
                                        setSaved(false);
                                        void loadUpazillas(district);
                                    }}
                                >
                                    <option value="">
                                        {loadingDistricts ? "Loading districts..." : "Select district"}
                                    </option>

                                    {districts.map((district) => (
                                        <option key={district} value={district}>
                                            {district}
                                        </option>
                                    ))}
                                </select>

                                {field.state.meta.errors.length > 0 && (
                                    <p className="text-sm text-destructive">
                                        {field.state.meta.errors
                                            .map((error) =>
                                                typeof error === "string" ? error : error?.message,
                                            )
                                            .filter(Boolean)
                                            .join(", ")}
                                    </p>
                                )}
                            </div>
                        )}
                    </form.Field>

                    <form.Field name="upazilla">
                        {(field) => (
                            <div className="space-y-2">
                                <Label htmlFor="upazilla">Upazila</Label>

                                <select
                                    id="upazilla"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={field.state.value}
                                    disabled={!districts.length || loadingUpazillas}
                                    onBlur={field.handleBlur}
                                    onChange={(event) => {
                                        field.handleChange(event.target.value);
                                        setSaved(false);
                                    }}
                                >
                                    <option value="">
                                        {loadingUpazillas ? "Loading upazilas..." : "Select upazila"}
                                    </option>

                                    {upazillas.map((upazilla) => (
                                        <option key={upazilla} value={upazilla}>
                                            {upazilla}
                                        </option>
                                    ))}
                                </select>

                                {field.state.meta.errors.length > 0 && (
                                    <p className="text-sm text-destructive">
                                        {field.state.meta.errors
                                            .map((error) =>
                                                typeof error === "string" ? error : error?.message,
                                            )
                                            .filter(Boolean)
                                            .join(", ")}
                                    </p>
                                )}
                            </div>
                        )}
                    </form.Field>

                    <div className="space-y-2 sm:col-span-2">
                        <form.Field name="address">
                            {(field) => (
                                <>
                                    <Label htmlFor="address">Full address</Label>
                                    <Textarea
                                        id="address"
                                        placeholder="Village/area, road, house number, etc."
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(event) => field.handleChange(event.target.value)}
                                        rows={3}
                                    />
                                    {field.state.meta.errors.length > 0 && (
                                        <p className="text-sm text-destructive">
                                            {field.state.meta.errors
                                                .map((error) =>
                                                    typeof error === "string" ? error : error?.message,
                                                )
                                                .filter(Boolean)
                                                .join(", ")}
                                        </p>
                                    )}
                                </>
                            )}
                        </form.Field>
                    </div>
                </div>
            </section>

            {/* Previous academic records */}
            {renderAcademicSection(
                0,
                "SSC / Equivalent",
                "Enter your SSC or equivalent examination results.",
            )}

            {renderAcademicSection(
                1,
                "HSC / Equivalent",
                "Enter your HSC or equivalent examination results.",
            )}

            <div className="space-y-3">
                {statusMessage && (
                    <p
                        role="status"
                        className={`text-sm ${saved ? "text-green-600" : "text-muted-foreground"
                            }`}
                    >
                        {statusMessage}
                    </p>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-between">
                    <Button type="button" variant="outline" onClick={onBack}>
                        Back
                    </Button>
                    <Button type="submit" className="bg-cyan-700 text-white hover:bg-cyan-800">
                        Save & Continue
                    </Button>
                </div>
            </div>
        </form>
    );
}