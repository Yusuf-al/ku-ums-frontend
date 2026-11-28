import { z } from "zod"

/**
 * Schema used by the "Create User" form.
 *
 * Its input type must match the form's values exactly (all plain strings), so:
 *  - `phone` is a required string (no `.nullable()`)
 *  - `role` has no `.default()` (the form always supplies "STUDENT")
 *  - `profileImage` is not part of it (the image is handled outside the form)
 */
export const createUserValidationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(150, "Name cannot exceed 150 characters"),

  email: z
    .string("Invalid email address")
    .trim()
    .min(1, "Email is required")
    .max(255, "Email cannot exceed 255 characters")
    .toLowerCase(),

  password: z
    .string()
    .min(6, "Password must be at least 6 characters long.")
    .regex(/[a-z]/, "Password must contain at least 1 lowercase letter.")
    .regex(/[A-Z]/, "Password must contain at least 1 uppercase letter.")
    .regex(/[0-9]/, "Password must contain at least 1 number.")
    .regex(
      /[^A-Za-z0-9]/,
      "Password must contain at least 1 special character."
    ),

  phone: z
    .string()
    .trim()
    .regex(/^[0-9]+$/, "Phone number should contain only numbers.")
    .min(10, "Phone number must be at least 10 digits long.")
    .max(15, "Phone number must not exceed 15 digits."),

  role: z.string().min(1, "Role is required"),
  profileImage: z.instanceof(File).nullable(),
})

const currentYear = new Date().getFullYear()

const academicProfileSchema = z.object({
  examName: z.enum(["SSC", "HSC"]),
  passingYear: z
    .number()
    .int("Passing year must be a whole number")
    .min(1900, "Enter a valid passing year")
    .max(currentYear, "Passing year cannot be in the future"),
  gpa: z.number().min(0, "GPA cannot be below 0").max(5, "GPA cannot exceed 5"),
  board: z.string().trim().max(100, "Board name is too long"),
})

export const createStudentProfileValidationSchema = z.object({
  admissionSession: z
    .string()
    .trim()
    .min(1, "Admission session is required")
    .max(40, "Admission session is too long"),

  discipline: z.string().min(1, "Please select a discipline"),

  fatherName: z
    .string()
    .trim()
    .min(2, "Father's name must be at least 2 characters"),

  motherName: z
    .string()
    .trim()
    .min(2, "Mother's name must be at least 2 characters"),

  district: z.string().min(1, "Please select a district"),
  upazilla: z.string().min(1, "Please select an upazila"),

  address: z.string().trim(),

  dateOfBirth: z
    .string()
    .min(1, "Date of birth is required")
    .refine(
      (value) => !Number.isNaN(Date.parse(value)),
      "Invalid date of birth"
    ),

  admissionDate: z
    .string()
    .min(1, "Admission date is required")
    .refine(
      (value) => !Number.isNaN(Date.parse(value)),
      "Invalid admission date"
    ),

  pastAcademicProfile: z
    .array(academicProfileSchema)
    .length(2, "Both SSC and HSC records are required")
    .refine(
      (profiles) =>
        profiles.some((profile) => profile.examName === "SSC") &&
        profiles.some((profile) => profile.examName === "HSC"),
      "Both SSC and HSC records are required"
    ),
})

export type StudentProfileFormValues = z.infer<
  typeof createStudentProfileValidationSchema
>

export const MAX_FILE_SIZE = 5

export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE * 1024 * 1024

export const ACCEPTED_FILES_TYPES = ["image/png", "image/jpeg"]

export function isAcceptedFileSize(filesize: number) {
  return filesize <= MAX_FILE_SIZE_BYTES
}

export function isAcceptedFileTypes(fileTypes: string) {
  return ACCEPTED_FILES_TYPES.includes(fileTypes)
}
