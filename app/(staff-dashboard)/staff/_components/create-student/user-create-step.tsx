
// "use client";

// import { useEffect, useRef, useState } from "react";
// import {
//     Check,
//     Copy,
//     ImagePlus,
//     RefreshCcw,
//     ShieldCheck,
//     UserRound,
//     X,
// } from "lucide-react";
// import { useForm } from "@tanstack/react-form";

// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//     Field,
//     FieldError,
//     FieldGroup,
//     FieldLabel,
// } from "@/components/ui/field";

// import { generatePassword } from "@/lib/generatePassword";
// import { createUserValidationSchema } from "./validation";
// import { IUser, UserRole } from "@/types/user.types";
// import { useCreateUser } from "@/hooks/user.hook";
// import { toast } from "sonner";
// import { loadUserDraft, saveUserDraft, clearAllDrafts } from "@/lib/storage";



// type UserFormValues = {
//     name: string;
//     email: string;
//     phone: string;
//     password: string;
//     role: string;
// };



// const initialValues: UserFormValues = {
//     name: "",
//     email: "",
//     phone: "",
//     password: "",
//     role: "",
// };

// const escapeMessage = (error: unknown) =>
//     error instanceof Error ? error.message : "Something went wrong.";

// const inputClass = "h-11 rounded-xl px-4 border-slate-200 bg-white text-sm text-slate-800 shadow-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus-visible:border-[#00AEEF] focus-visible:ring-4 focus-visible:ring-[#00AEEF]/10 aria-invalid:border-red-400 aria-invalid:ring-red-100";

// export default function UserCreateStep({ onNext, role }: { onNext: () => void, role: string }) {
//     const fileInputRef = useRef<HTMLInputElement>(null);

//     const [password, setPassword] = useState("");
//     const [showPassword, setShowPassword] = useState(false);
//     const [copied, setCopied] = useState(false);
//     const [profileFile, setProfileFile] = useState<File | null>(null);
//     const [profileImage, setProfileImage] = useState<string | null>(null);
//     const [saved, setSaved] = useState(false);
//     const [statusMessage, setStatusMessage] = useState("");
//     const [isSubmitting, setIsSubmitting] = useState(false);
//     const { mutateAsync: createUser, isPending: creating } = useCreateUser()

//     const form = useForm({
//         defaultValues: { ...initialValues, role },
//         validators: {
//             onSubmit: createUserValidationSchema,
//         },
//         onSubmit: async ({ value }) => {
//             setIsSubmitting(true);
//             setStatusMessage("");

//             try {
//                 // Do not store passwords in localStorage.
//                 const userData: IUser = {
//                     name: value.name.trim(),
//                     email: value.email.trim(),
//                     passwordHash: value.password,
//                     phone: value.phone.trim(),
//                     role: value.role as UserRole,
//                     profileImage,

//                 };

//                 const response = await createUser(userData);
//                 console.log("create-user response:", response); // check the real shape here

//                 // adjust to your API shape, e.g. { success, data: { id, ... } }
//                 const created = response?.data ?? response;
//                 const userId = created?.id ?? created?._id;
//                 saveUserDraft({
//                     id: userId,
//                     name: value.name.trim(),
//                     email: value.email.trim(),
//                     phone: value.phone.trim(),
//                     role: value.role,
//                     password: value.password,
//                     profileImage,
//                 });

//                 toast.success("User has been created.");
//                 setSaved(true);
//                 onNext();
//                 setStatusMessage("User created and saved in this browser.");
//             } catch (error) {
//                 setSaved(false);
//                 setStatusMessage(
//                     `Could not save user information: ${escapeMessage(error)}`
//                 );
//             } finally {
//                 setIsSubmitting(false);
//             }
//         },
//     });

//     // Restore the previous draft after the component mounts.
//     useEffect(() => {
//         try {

//             const userData = loadUserDraft() as Partial<IUser>;

//             if (!userData) return;

//             form.setFieldValue("name", userData.name ?? "");
//             form.setFieldValue("email", userData.email ?? "");
//             form.setFieldValue("phone", userData.phone ?? "");
//             form.setFieldValue("password", userData.passwordHash ?? "");
//             form.setFieldValue("role", role);
//             setProfileImage(userData.profileImage ?? null);
//         } catch {
//             setStatusMessage("The saved draft could not be restored.");
//         }
//         // Restore once on mount.
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, []);

//     const handleGeneratePassword = () => {
//         const generated = generatePassword();

//         setPassword(generated);
//         form.setFieldValue("password", generated);
//         setCopied(false);
//         setSaved(false);
//         setStatusMessage("");
//     };

//     const handleCopyPassword = async () => {
//         if (!password) {
//             setStatusMessage("Generate a password first.");
//             return;
//         }

//         try {
//             await navigator.clipboard.writeText(password);
//             setCopied(true);
//             setStatusMessage("Password copied to clipboard.");

//             window.setTimeout(() => setCopied(false), 2000);
//         } catch {
//             setStatusMessage(
//                 "Clipboard access is unavailable. You can select and copy the password manually."
//             );
//         }
//     };

//     const handleImageChange = (file: File | null) => {
//         if (!file) return;

//         if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
//             setStatusMessage("Choose a JPG, PNG, or WEBP image.");
//             return;
//         }
//         if (file.size > 5 * 1024 * 1024) {
//             setStatusMessage("Choose an image smaller than 5 MB.");
//             return;
//         }

//         if (profileImage) URL.revokeObjectURL(profileImage);
//         setProfileFile(file);
//         setProfileImage(URL.createObjectURL(file));
//         setSaved(false);
//         setStatusMessage("Image selected.");
//     };

//     const removeImage = () => {
//         if (profileImage) URL.revokeObjectURL(profileImage);
//         setProfileFile(null);
//         setProfileImage(null);
//         if (fileInputRef.current) fileInputRef.current.value = "";
//         setSaved(false);
//         setStatusMessage("Profile image removed.");
//     };

//     const clearDraft = () => {
//         try {
//             clearAllDrafts()

//             form.reset();
//             setPassword("");
//             setProfileImage(null);
//             setCopied(false);
//             setSaved(false);
//             setStatusMessage("Saved draft cleared.");

//             if (fileInputRef.current) {
//                 fileInputRef.current.value = "";
//             }
//         } catch {
//             setStatusMessage("Could not clear the saved draft.");
//         }
//     };

//     return (
//         <div className="mx-auto w-full max-w-4xl space-y-6">
//             {/* Page heading */}
//             <div className="flex items-start gap-4">
//                 <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF8FE] text-[#008FC5]">
//                     <UserRound className="h-6 w-6" />
//                 </div>

//                 <div>
//                     <p className="text-sm font-semibold text-[#008FC5]">
//                         KU · User Management
//                     </p>
//                     <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
//                         Create User Account
//                     </h2>
//                     <p className="mt-1 text-sm leading-6 text-slate-500">
//                         Enter the basic account information to continue creating a
//                         student profile.
//                     </p>
//                 </div>
//             </div>

//             {/* Main form */}
//             <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
//                 <div className="h-1.5 bg-gradient-to-r from-[#00AEEF] via-[#35BCEB] to-[#F58220]" />

//                 <form
//                     className="space-y-7 p-5 sm:p-8"
//                     onSubmit={(event) => {
//                         event.preventDefault();
//                         event.stopPropagation();
//                         void form.handleSubmit();
//                     }}
//                 >
//                     <div>
//                         <h3 className="text-base font-semibold text-slate-900">
//                             Account information
//                         </h3>
//                         <p className="mt-1 text-sm text-slate-500">
//                             Provide the user&apos;s contact details and account credentials.
//                         </p>
//                     </div>

//                     <FieldGroup className="grid gap-5 sm:grid-cols-2">
//                         {/* Name */}
//                         <form.Field name="name">
//                             {(field) => {
//                                 const invalid =
//                                     field.state.meta.isTouched &&
//                                     !field.state.meta.isValid;

//                                 return (
//                                     <Field data-invalid={invalid} className="gap-2">
//                                         <FieldLabel htmlFor={field.name}>
//                                             Full name <span className="text-[#F58220]">*</span>
//                                         </FieldLabel>
//                                         <Input
//                                             id={field.name}
//                                             name={field.name}
//                                             value={field.state.value}
//                                             onChange={(e) => {
//                                                 field.handleChange(e.target.value);
//                                                 setSaved(false);
//                                             }}
//                                             onBlur={field.handleBlur}
//                                             autoComplete="name"
//                                             placeholder="Enter full name"
//                                             aria-invalid={invalid}
//                                             className={inputClass}
//                                         />
//                                         {invalid && (
//                                             <FieldError errors={field.state.meta.errors} />
//                                         )}
//                                     </Field>
//                                 );
//                             }}
//                         </form.Field>

//                         {/* Email */}
//                         <form.Field name="email">
//                             {(field) => {
//                                 const invalid =
//                                     field.state.meta.isTouched &&
//                                     !field.state.meta.isValid;

//                                 return (
//                                     <Field data-invalid={invalid} className="gap-2">
//                                         <FieldLabel htmlFor={field.name}>
//                                             Email address <span className="text-[#F58220]">*</span>
//                                         </FieldLabel>
//                                         <Input
//                                             id={field.name}
//                                             name={field.name}
//                                             type="email"
//                                             value={field.state.value}
//                                             onChange={(e) => {
//                                                 field.handleChange(e.target.value);
//                                                 setSaved(false);
//                                             }}
//                                             onBlur={field.handleBlur}
//                                             autoComplete="email"
//                                             placeholder="name@example.com"
//                                             aria-invalid={invalid}
//                                             className={inputClass}
//                                         />
//                                         {invalid && (
//                                             <FieldError errors={field.state.meta.errors} />
//                                         )}
//                                     </Field>
//                                 );
//                             }}
//                         </form.Field>

//                         {/* Phone */}
//                         <form.Field name="phone">
//                             {(field) => {
//                                 const invalid =
//                                     field.state.meta.isTouched &&
//                                     !field.state.meta.isValid;

//                                 return (
//                                     <Field data-invalid={invalid} className="gap-2">
//                                         <FieldLabel htmlFor={field.name}>
//                                             Phone number
//                                         </FieldLabel>
//                                         <Input
//                                             id={field.name}
//                                             name={field.name}
//                                             type="tel"
//                                             value={field.state.value}
//                                             onChange={(e) => {
//                                                 field.handleChange(e.target.value);
//                                                 setSaved(false);
//                                             }}
//                                             onBlur={field.handleBlur}
//                                             autoComplete="tel"
//                                             placeholder="+8801XXXXXXXXX"
//                                             aria-invalid={invalid}
//                                             className={inputClass}
//                                         />
//                                         {invalid && (
//                                             <FieldError errors={field.state.meta.errors} />
//                                         )}
//                                     </Field>
//                                 );
//                             }}
//                         </form.Field>

//                         {/* Role */}
//                         <form.Field name="role">
//                             {(field) => (
//                                 <Field className="gap-2">
//                                     <FieldLabel htmlFor={field.name}>Account role</FieldLabel>
//                                     <Input
//                                         id={field.name}
//                                         value={field.state.value}
//                                         readOnly
//                                         className={inputClass}
//                                     />
//                                     <p className="text-xs text-slate-500">
//                                         This step creates a student account.
//                                     </p>
//                                 </Field>
//                             )}
//                         </form.Field>
//                     </FieldGroup>

//                     {/* Password */}
//                     <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
//                         <div>
//                             <h3 className="text-sm font-semibold text-slate-900">
//                                 Account password
//                             </h3>
//                             <p className="mt-1 text-xs leading-5 text-slate-500">
//                                 Generate a strong temporary password for this account.
//                             </p>
//                         </div>

//                         <form.Field name="password">
//                             {(field) => {
//                                 const invalid =
//                                     field.state.meta.isTouched &&
//                                     !field.state.meta.isValid;

//                                 return (
//                                     <Field data-invalid={invalid} className="gap-2">
//                                         <FieldLabel htmlFor={field.name}>Password</FieldLabel>

//                                         <div className="flex flex-col gap-2 sm:flex-row">
//                                             <Input
//                                                 id={field.name}
//                                                 name={field.name}
//                                                 type={showPassword ? "text" : "password"}
//                                                 value={field.state.value}
//                                                 onChange={(e) => {
//                                                     field.handleChange(e.target.value);
//                                                     setPassword(e.target.value);
//                                                     setSaved(false);
//                                                 }}
//                                                 onBlur={field.handleBlur}
//                                                 autoComplete="new-password"
//                                                 placeholder="Generate or enter a password"
//                                                 aria-invalid={invalid}
//                                                 className={inputClass}
//                                             />

//                                             <Button
//                                                 type="button"
//                                                 variant="outline"
//                                                 onClick={handleGeneratePassword}
//                                                 className="h-11 gap-2 border-[#00AEEF]/40 bg-white text-[#008FC5] hover:bg-[#EAF8FE] hover:text-[#007DAE]"
//                                             >
//                                                 <RefreshCcw className="h-4 w-4" />
//                                                 Generate
//                                             </Button>
//                                         </div>

//                                         {invalid && (
//                                             <FieldError errors={field.state.meta.errors} />
//                                         )}

//                                         <div className="flex flex-wrap items-center gap-3">
//                                             <Button
//                                                 type="button"
//                                                 variant="ghost"
//                                                 size="sm"
//                                                 onClick={() => setShowPassword((current) => !current)}
//                                                 className="px-2 text-slate-600 hover:text-[#008FC5]"
//                                             >
//                                                 {showPassword ? "Hide password" : "Show password"}
//                                             </Button>

//                                             <Button
//                                                 type="button"
//                                                 variant="ghost"
//                                                 size="sm"
//                                                 onClick={handleCopyPassword}
//                                                 isDisabled={!field.state.value}
//                                                 className="gap-2 px-2 text-slate-600 hover:text-[#008FC5]"
//                                             >
//                                                 {copied ? (
//                                                     <Check className="h-4 w-4 text-emerald-600" />
//                                                 ) : (
//                                                     <Copy className="h-4 w-4" />
//                                                 )}
//                                                 {copied ? "Copied" : "Copy password"}
//                                             </Button>
//                                         </div>
//                                     </Field>
//                                 );
//                             }}
//                         </form.Field>
//                     </div>

//                     {/* Profile image */}
//                     <div className="space-y-3">
//                         <div>
//                             <Label className="text-sm font-semibold text-slate-900">
//                                 Profile image
//                             </Label>
//                             <p className="mt-1 text-xs text-slate-500">
//                                 JPG, PNG, or WEBP. Maximum size 5 MB.
//                             </p>
//                         </div>

//                         <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-slate-300 p-4 sm:flex-row sm:items-center">
//                             <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-[#EAF8FE] text-[#008FC5]">
//                                 {profileImage ? (
//                                     // The image URL is a data URL created from the selected file.
//                                     // eslint-disable-next-line @next/next/no-img-element
//                                     <img
//                                         src={profileImage}
//                                         alt="Profile preview"
//                                         className="h-full w-full object-cover"
//                                     />
//                                 ) : (
//                                     <UserRound className="h-8 w-8" />
//                                 )}
//                             </div>

//                             <div className="min-w-0 flex-1">
//                                 <p className="text-sm font-semibold text-slate-800">
//                                     Upload a profile photo
//                                 </p>
//                                 <p className="mt-1 text-xs leading-5 text-slate-500">
//                                     This image will be included in the saved browser draft.
//                                 </p>
//                             </div>

//                             <input
//                                 ref={fileInputRef}
//                                 type="file"
//                                 accept="image/png,image/jpeg,image/webp"
//                                 className="hidden"
//                                 onChange={(event) => {
//                                     handleImageChange(event.target.files?.[0] ?? null);
//                                 }}
//                             />

//                             <div className="flex items-center gap-2">
//                                 <Button
//                                     type="button"
//                                     variant="outline"
//                                     onClick={() => fileInputRef.current?.click()}
//                                     className="h-10 gap-2 border-[#00AEEF]/40 hover:bg-[#EAF8FE]"
//                                 >
//                                     <ImagePlus className="h-4 w-4 text-[#008FC5]" />
//                                     Choose image
//                                 </Button>

//                                 {profileImage && (
//                                     <Button
//                                         type="button"
//                                         variant="ghost"
//                                         size="icon"
//                                         aria-label="Remove profile image"
//                                         onClick={removeImage}
//                                         className=" text-slate-500 hover:bg-orange-50 hover:text-[#F58220]"
//                                     >
//                                         <X className="h-4 w-4" />
//                                     </Button>
//                                 )}
//                             </div>
//                         </div>
//                     </div>

//                     {/* Security note */}
//                     <div className="flex items-start gap-3 rounded-xl border border-[#00AEEF]/20 bg-[#EAF8FE]/60 p-4">
//                         <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#008FC5]" />
//                         <p className="text-xs leading-5 text-slate-600">
//                             Your draft is saved only in this browser. The password is
//                             intentionally excluded from localStorage. Submit the account
//                             through your authenticated backend when you are ready to create
//                             the actual user.
//                         </p>
//                     </div>

//                     {/* Status message */}
//                     {statusMessage && (
//                         <p
//                             role="status"
//                             aria-live="polite"
//                             className={`rounded-xl border p-3 text-sm ${saved
//                                 ? "border-emerald-200 bg-emerald-50 text-emerald-700"
//                                 : "border-slate-200 bg-slate-50 text-slate-600"
//                                 }`}
//                         >
//                             {statusMessage}
//                         </p>
//                     )}

//                     {/* Actions */}
//                     <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
//                         <Button
//                             type="button"
//                             variant="ghost"
//                             onClick={clearDraft}
//                             className=" text-slate-500 hover:bg-orange-50 hover:text-[#F58220]"
//                         >
//                             Clear saved draft
//                         </Button>

//                         <Button type="submit" className="h-11 bg-[#00AEEF] px-6 font-semibold text-white shadow-sm hover:bg-[#0098D1]">
//                             Save & Continue
//                         </Button>
//                     </div>
//                 </form>
//             </div>
//         </div>
//     );
// }


"use client";

import { useEffect, useRef, useState } from "react";
import {
    Check,
    Copy,
    ImagePlus,
    RefreshCcw,
    ShieldCheck,
    UserRound,
    X,
} from "lucide-react";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";

import { generatePassword } from "@/lib/generatePassword";
import { createUserValidationSchema, isAcceptedFileSize, isAcceptedFileTypes, MAX_FILE_SIZE } from "./validation";
import { IUser, UserRole } from "@/types/user.types";
import { useCreateUser } from "@/hooks/user.hook";
import { loadUserDraft, saveUserDraft, clearAllDrafts } from "@/lib/storage";



type UserFormValues = {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: string;
    profileImage: File | null;
};

const initialValues: UserFormValues = {
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "",
    profileImage: null,
};

const escapeMessage = (error: unknown) =>
    error instanceof Error ? error.message : "Something went wrong.";

const inputClass =
    "h-11 rounded-xl px-4 border-slate-200 bg-white text-sm text-slate-800 shadow-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus-visible:border-[#00AEEF] focus-visible:ring-4 focus-visible:ring-[#00AEEF]/10 aria-invalid:border-red-400 aria-invalid:ring-red-100";

export default function UserCreateStep({
    onNext,
    role,
}: {
    onNext: () => void;
    role: string;
}) {
    const [password, setPassword] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [copied, setCopied] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [saved, setSaved] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { mutateAsync: createUser, isPending: creating } = useCreateUser();

    const form = useForm({
        defaultValues: { ...initialValues, role },
        validators: {
            onSubmit: createUserValidationSchema,
        },
        onSubmit: async ({ value }) => {
            setIsSubmitting(true);
            setStatusMessage("");

            try {
                const userData: IUser = {
                    name: value.name.trim(),
                    email: value.email.trim(),
                    passwordHash: value.password,
                    phone: value.phone.trim(),
                    role: value.role as UserRole,
                    profileImage: value.profileImage,
                };

                const response = await createUser(userData);

                // adjust to your API shape, e.g. { success, data: { id, ... } }
                const created = response?.data ?? response;
                const userId = created?.id ?? created?._id;

                // Never store the password or the image in localStorage.
                saveUserDraft({
                    id: userId,
                    name: value.name.trim(),
                    email: value.email.trim(),
                    phone: value.phone.trim(),
                    role: value.role,
                    password: value.password,
                    profileImage: value.profileImage,
                });

                toast.success("User has been created.");
                setSaved(true);
                setStatusMessage("User created successfully.");
                onNext();
            } catch (error) {
                setSaved(false);
                setStatusMessage(
                    `Could not save user information: ${escapeMessage(error)}`
                );
            } finally {
                setIsSubmitting(false);
            }
        },
    });

    // Restore the previous draft (text fields only) after mount.
    useEffect(() => {
        try {
            const userData = loadUserDraft() as Partial<IUser> | null;

            if (!userData) return;

            form.setFieldValue("name", userData.name ?? "");
            form.setFieldValue("email", userData.email ?? "");
            form.setFieldValue("phone", userData.phone ?? "");
            form.setFieldValue("role", role);
        } catch {
            setStatusMessage("The saved draft could not be restored.");
        }
        // Restore once on mount.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Free the object URL when the preview changes or on unmount.
    useEffect(() => {
        return () => {
            if (imagePreview) URL.revokeObjectURL(imagePreview);
        };
    }, [imagePreview]);

    const handleGeneratePassword = () => {
        const generated = generatePassword();

        setPassword(generated);
        form.setFieldValue("password", generated);
        setCopied(false);
        setSaved(false);
        setStatusMessage("");
    };

    const handleCopyPassword = async () => {
        const current = form.getFieldValue("password");

        if (!current) {
            setStatusMessage("Generate a password first.");
            return;
        }

        try {
            await navigator.clipboard.writeText(current);
            setCopied(true);
            setStatusMessage("Password copied to clipboard.");

            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            setStatusMessage(
                "Clipboard access is unavailable. You can select and copy the password manually."
            );
        }
    };

    const clearDraft = () => {
        try {
            clearAllDrafts();

            form.reset(); // also resets profileImage to null
            setPassword("");
            setImagePreview(null);
            setCopied(false);
            setSaved(false);
            setStatusMessage("Saved draft cleared.");
        } catch {
            setStatusMessage("Could not clear the saved draft.");
        }
    };

    return (
        <div className="mx-auto w-full max-w-4xl space-y-6">
            {/* Page heading */}
            <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF8FE] text-[#008FC5]">
                    <UserRound className="h-6 w-6" />
                </div>

                <div>
                    <p className="text-sm font-semibold text-[#008FC5]">
                        KU · User Management
                    </p>
                    <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                        Create User Account
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                        Enter the basic account information to continue creating a
                        student profile.
                    </p>
                </div>
            </div>

            {/* Main form */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="h-1.5 bg-gradient-to-r from-[#00AEEF] via-[#35BCEB] to-[#F58220]" />

                <form
                    className="space-y-7 p-5 sm:p-8"
                    onSubmit={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        void form.handleSubmit();
                    }}
                >
                    <div>
                        <h3 className="text-base font-semibold text-slate-900">
                            Account information
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                            Provide the user&apos;s contact details and account credentials.
                        </p>
                    </div>

                    <FieldGroup className="grid gap-5 sm:grid-cols-2">
                        {/* Name */}
                        <form.Field name="name">
                            {(field) => {
                                const invalid =
                                    field.state.meta.isTouched &&
                                    !field.state.meta.isValid;

                                return (
                                    <Field data-invalid={invalid} className="gap-2">
                                        <FieldLabel htmlFor={field.name}>
                                            Full name <span className="text-[#F58220]">*</span>
                                        </FieldLabel>
                                        <Input
                                            id={field.name}
                                            name={field.name}
                                            value={field.state.value}
                                            onChange={(e) => {
                                                field.handleChange(e.target.value);
                                                setSaved(false);
                                            }}
                                            onBlur={field.handleBlur}
                                            autoComplete="name"
                                            placeholder="Enter full name"
                                            aria-invalid={invalid}
                                            className={inputClass}
                                        />
                                        {invalid && (
                                            <FieldError errors={field.state.meta.errors} />
                                        )}
                                    </Field>
                                );
                            }}
                        </form.Field>

                        {/* Email */}
                        <form.Field name="email">
                            {(field) => {
                                const invalid =
                                    field.state.meta.isTouched &&
                                    !field.state.meta.isValid;

                                return (
                                    <Field data-invalid={invalid} className="gap-2">
                                        <FieldLabel htmlFor={field.name}>
                                            Email address <span className="text-[#F58220]">*</span>
                                        </FieldLabel>
                                        <Input
                                            id={field.name}
                                            name={field.name}
                                            type="email"
                                            value={field.state.value}
                                            onChange={(e) => {
                                                field.handleChange(e.target.value);
                                                setSaved(false);
                                            }}
                                            onBlur={field.handleBlur}
                                            autoComplete="email"
                                            placeholder="name@example.com"
                                            aria-invalid={invalid}
                                            className={inputClass}
                                        />
                                        {invalid && (
                                            <FieldError errors={field.state.meta.errors} />
                                        )}
                                    </Field>
                                );
                            }}
                        </form.Field>

                        {/* Phone */}
                        <form.Field name="phone">
                            {(field) => {
                                const invalid =
                                    field.state.meta.isTouched &&
                                    !field.state.meta.isValid;

                                return (
                                    <Field data-invalid={invalid} className="gap-2">
                                        <FieldLabel htmlFor={field.name}>
                                            Phone number
                                        </FieldLabel>
                                        <Input
                                            id={field.name}
                                            name={field.name}
                                            type="tel"
                                            value={field.state.value}
                                            onChange={(e) => {
                                                field.handleChange(e.target.value);
                                                setSaved(false);
                                            }}
                                            onBlur={field.handleBlur}
                                            autoComplete="tel"
                                            placeholder="+8801XXXXXXXXX"
                                            aria-invalid={invalid}
                                            className={inputClass}
                                        />
                                        {invalid && (
                                            <FieldError errors={field.state.meta.errors} />
                                        )}
                                    </Field>
                                );
                            }}
                        </form.Field>

                        {/* Role */}
                        <form.Field name="role">
                            {(field) => (
                                <Field className="gap-2">
                                    <FieldLabel htmlFor={field.name}>Account role</FieldLabel>
                                    <Input
                                        id={field.name}
                                        value={field.state.value}
                                        readOnly
                                        className={inputClass}
                                    />
                                    <p className="text-xs text-slate-500">
                                        This step creates a student account.
                                    </p>
                                </Field>
                            )}
                        </form.Field>
                    </FieldGroup>

                    {/* Password */}
                    <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                        <div>
                            <h3 className="text-sm font-semibold text-slate-900">
                                Account password
                            </h3>
                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Generate a strong temporary password for this account.
                            </p>
                        </div>

                        <form.Field name="password">
                            {(field) => {
                                const invalid =
                                    field.state.meta.isTouched &&
                                    !field.state.meta.isValid;

                                return (
                                    <Field data-invalid={invalid} className="gap-2">
                                        <FieldLabel htmlFor={field.name}>Password</FieldLabel>

                                        <div className="flex flex-col gap-2 sm:flex-row">
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                type={showPassword ? "text" : "password"}
                                                value={field.state.value}
                                                onChange={(e) => {
                                                    field.handleChange(e.target.value);
                                                    setPassword(e.target.value);
                                                    setSaved(false);
                                                }}
                                                onBlur={field.handleBlur}
                                                autoComplete="new-password"
                                                placeholder="Generate or enter a password"
                                                aria-invalid={invalid}
                                                className={inputClass}
                                            />

                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={handleGeneratePassword}
                                                className="h-11 gap-2 border-[#00AEEF]/40 bg-white text-[#008FC5] hover:bg-[#EAF8FE] hover:text-[#007DAE]"
                                            >
                                                <RefreshCcw className="h-4 w-4" />
                                                Generate
                                            </Button>
                                        </div>

                                        {invalid && (
                                            <FieldError errors={field.state.meta.errors} />
                                        )}

                                        <div className="flex flex-wrap items-center gap-3">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => setShowPassword((current) => !current)}
                                                className="px-2 text-slate-600 hover:text-[#008FC5]"
                                            >
                                                {showPassword ? "Hide password" : "Show password"}
                                            </Button>

                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={handleCopyPassword}
                                                isDisabled={!field.state.value}
                                                className="gap-2 px-2 text-slate-600 hover:text-[#008FC5]"
                                            >
                                                {copied ? (
                                                    <Check className="h-4 w-4 text-emerald-600" />
                                                ) : (
                                                    <Copy className="h-4 w-4" />
                                                )}
                                                {copied ? "Copied" : "Copy password"}
                                            </Button>
                                        </div>
                                    </Field>
                                );
                            }}
                        </form.Field>
                    </div>

                    {/* Profile image */}
                    <form.Field name="profileImage">
                        {(field) => {
                            const imageFile = field.state.value;

                            return (
                                <Field className="gap-2">
                                    <FieldLabel htmlFor={field.name}>Profile image</FieldLabel>

                                    <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-slate-300 p-4 sm:flex-row sm:items-center">
                                        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-[#EAF8FE] text-[#008FC5]">
                                            {imagePreview ? (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img
                                                    src={imagePreview}
                                                    alt="Profile preview"
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <UserRound className="h-8 w-8" />
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-semibold text-slate-800">
                                                Upload a profile photo
                                            </p>

                                            {imageFile ? (
                                                <p className="mt-1 truncate text-xs text-slate-600">
                                                    {imageFile.name} ·{" "}
                                                    {(imageFile.size / 1024 / 1024).toFixed(2)} MB
                                                </p>
                                            ) : (
                                                <p className="mt-1 text-xs text-slate-500">
                                                    JPG, JPEG or PNG · Maximum {MAX_FILE_SIZE} MB
                                                </p>
                                            )}
                                        </div>

                                        <Input
                                            ref={fileInputRef}
                                            id={field.name}
                                            name={field.name}
                                            type="file"
                                            accept="image/jpeg,image/jpg,image/png"
                                            className="sr-only"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0] ?? null;

                                                if (
                                                    file &&
                                                    (!isAcceptedFileSize(file.size) ||
                                                        !isAcceptedFileTypes(file.type))
                                                ) {
                                                    setStatusMessage(
                                                        "Invalid image. Check the file type and size."
                                                    );
                                                    e.target.value = "";
                                                    return;
                                                }

                                                setStatusMessage("");
                                                field.handleChange(file);
                                                setImagePreview(
                                                    file ? URL.createObjectURL(file) : null
                                                );
                                                setSaved(false);
                                            }}
                                        />

                                        <div className="flex items-center gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="h-10 gap-2 border-[#00AEEF]/40 hover:bg-[#EAF8FE]"
                                            >
                                                <ImagePlus className="h-4 w-4 text-[#008FC5]" />
                                                {imageFile ? "Change image" : "Choose image"}
                                            </Button>

                                            {imageFile && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label="Remove profile image"
                                                    onClick={() => {
                                                        field.handleChange(null);
                                                        setImagePreview(null);
                                                        setSaved(false);
                                                    }}
                                                    className="text-slate-500 hover:bg-orange-50 hover:text-[#F58220]"
                                                >
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>

                                    {field.state.meta.isTouched && !field.state.meta.isValid && (
                                        <FieldError errors={field.state.meta.errors} />
                                    )}
                                </Field>
                            );
                        }}
                    </form.Field>

                    {/* Security note */}
                    <div className="flex items-start gap-3 rounded-xl border border-[#00AEEF]/20 bg-[#EAF8FE]/60 p-4">
                        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#008FC5]" />
                        <p className="text-xs leading-5 text-slate-600">
                            Your draft is saved only in this browser. The password and
                            profile image are intentionally excluded from localStorage.
                            The image is uploaded when you save the account.
                        </p>
                    </div>

                    {/* Status message */}
                    {statusMessage && (
                        <p
                            role="status"
                            aria-live="polite"
                            className={`rounded-xl border p-3 text-sm ${saved
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-slate-200 bg-slate-50 text-slate-600"
                                }`}
                        >
                            {statusMessage}
                        </p>
                    )}

                    {/* Actions */}
                    <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={clearDraft}
                            className="text-slate-500 hover:bg-orange-50 hover:text-[#F58220]"
                        >
                            Clear saved draft
                        </Button>

                        <Button
                            type="submit"
                            isDisabled={isSubmitting || creating}
                            className="h-11 bg-[#00AEEF] px-6 font-semibold text-white shadow-sm hover:bg-[#0098D1]"
                        >
                            {isSubmitting || creating ? "Saving..." : "Save & Continue"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}