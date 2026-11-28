"use client";

import { useState } from "react";
import { KU_LOGO } from "../page";
import { Label } from "@/components/ui/label";
import { ArrowRight, Eye, EyeOff, LockKeyhole, UserRound } from "lucide-react";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useLogin } from "@/hooks/auth.hooks";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { jwtDecode } from "jwt-decode";
import { AuthUser } from "@/types/auth.types";
import { getUserDataApi } from "@/api/auth.api";


export default function LoginForm() {
    const [userId, setUserId] = useState("");
    const [password, setPassword] = useState("Abc@123");
    const [showPassword, setShowPassword] = useState(false);
    const { mutateAsync: login, isPending } = useLogin();
    const router = useRouter();
    const queryClient = useQueryClient();

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!userId.trim() || !password.trim()) {
            toast.error("Please enter your User ID and password.");
            return;
        }


        try {
            const result = await login({
                uid: userId.trim(),
                password,
            });

            const accessToken = result?.data?.accessToken;


            if (!accessToken) {
                throw new Error("Access token not found.");
            }

            const decoded = jwtDecode<AuthUser>(accessToken);


            let dashboardPath: string;

            switch (decoded.role) {
                case "STUDENT":
                    dashboardPath = "/student/dashboard";
                    break;
                case "TEACHER":
                    dashboardPath = "/teacher/dashboard";
                    break;
                case "STAFF":
                    dashboardPath = "/staff/dashboard";
                    break;
                case "SUPER_ADMIN":
                    dashboardPath = "/super-admin/dashboard";
                    break;
                default:
                    toast.error("Invalid user role.");
                    return;
            }

            await queryClient.fetchQuery({
                queryKey: ["auth-user"],
                queryFn: getUserDataApi,
                staleTime: 0,
            });

            toast.success("User logged in successfully!");
            router.replace(dashboardPath);
        } catch (error: any) {
            console.error("Login failed:", error);

            toast.error(
                error?.message || "Login failed. Please check your credentials."
            );
        }
    };

    return (
        <section className="relative flex min-h-screen flex-1 items-center justify-center overflow-hidden bg-gradient-to-br from-white via-white to-[#eef9fe] px-5 py-8 sm:px-10 lg:px-8 xl:px-12">
            {/* Soft decorative background accents */}
            <div className="pointer-events-none absolute -right-28 -top-28 h-72 w-72 rounded-full bg-[#00AEEF]/[0.07] blur-2xl" />
            <div className="pointer-events-none absolute -bottom-28 -right-20 h-72 w-72 rounded-full bg-[#F58220]/[0.08] blur-2xl" />

            <div className="relative z-10 w-full max-w-md">
                {/* Mobile brand */}
                <div className="mb-8 flex items-center gap-3 lg:hidden">
                    <img
                        src={KU_LOGO}
                        alt="Khulna University logo"
                        className="h-14 w-12 object-contain"
                    />
                    <div>
                        <h1 className="text-lg font-bold text-[#075477]">
                            Khulna University
                        </h1>
                        <p className="text-xs text-slate-500">
                            Knowledge | Excellence | Progress
                        </p>
                    </div>
                </div>

                <div className="rounded-3xl border border-white bg-white/90 p-6 shadow-[0_20px_70px_-25px_rgba(0,75,115,0.22)] sm:p-9">
                    <div className="mb-8 text-center">
                        <div className="mx-auto mb-5 flex h-[76px] w-[76px] items-center justify-center rounded-2xl bg-[#eaf8fe]">
                            <img
                                src={KU_LOGO}
                                alt="Khulna University crest"
                                className="h-14 w-12 object-contain"
                            />
                        </div>

                        <h2 className="text-2xl font-bold tracking-tight text-[#123b59] sm:text-3xl">
                            Welcome Back!
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Login to your Khulna University account
                        </p>
                    </div>

                    <form className="space-y-5" onSubmit={handleLogin}>
                        <div className="space-y-2">
                            <Label
                                htmlFor="userId"
                                className="text-sm font-semibold text-[#24455f]"
                            >
                                User ID
                            </Label>

                            <div className="relative">
                                <UserRound className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                                <Input
                                    id="userId"
                                    name="userId"
                                    type="text"
                                    autoComplete="username"
                                    placeholder="Enter your student / employee ID"
                                    value={userId}
                                    onChange={(event) => setUserId(event.target.value)}
                                    required
                                    className="h-13 rounded-xl border-slate-200 bg-white pl-12 text-sm focus-visible:border-[#00AEEF] focus-visible:ring-[#00AEEF]/25"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label
                                htmlFor="password"
                                className="text-sm font-semibold text-[#24455f]"
                            >
                                Password
                            </Label>

                            <div className="relative">
                                <LockKeyhole className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                                <Input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="current-password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    required
                                    className="h-13 rounded-xl border-slate-200 bg-white pl-12 pr-12 text-sm focus-visible:border-[#00AEEF] focus-visible:ring-[#00AEEF]/25"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword((value) => !value)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    aria-pressed={showPassword}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-2 text-slate-400 transition hover:text-[#00AEEF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AEEF]"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-5 w-5" />
                                    ) : (
                                        <Eye className="h-5 w-5" />
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <Link
                                href="/forgot-password"
                                className="text-sm font-semibold text-[#009bd5] transition hover:text-[#F58220]"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        <Button
                            type="submit"
                            isDisabled={isPending}
                            className="h-13 w-full rounded-xl bg-[#00AEEF] text-base font-semibold text-white shadow-lg shadow-sky-100 transition hover:bg-[#0098d1] active:scale-[0.99] disabled:opacity-70"
                        >
                            {isPending ? "Logging in..." : "Login"}
                            {!isPending && <ArrowRight className="ml-2 h-5 w-5" />}
                        </Button>
                    </form>

                    <div className="mt-8 flex items-center gap-3">
                        <div className="h-px flex-1 bg-slate-200" />
                        <span className="text-[11px] font-semibold tracking-[0.15em] text-[#24455f]">
                            KHULNA UNIVERSITY
                        </span>
                        <div className="h-px flex-1 bg-slate-200" />
                    </div>

                    <p className="mt-3 text-center text-xs text-slate-500">
                        Knowledge <span className="mx-1">|</span> Excellence
                        <span className="mx-1">|</span> Progress
                    </p>

                    <div className="mt-6 rounded-xl bg-[#eaf7fd] px-3 py-3 text-center text-xs leading-5 text-[#32617c]">
                        For technical support, contact your institution administrator.
                    </div>
                </div>

                <p className="mt-6 text-center text-xs text-slate-400">
                    © {new Date().getFullYear()} Khulna University. All rights reserved.
                </p>

                <p className="mt-2 text-center">
                    <a
                        href="https://ku.ac.bd/"
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-[#009bd5] hover:text-[#F58220]"
                    >
                        Visit Official Website ↗
                    </a>
                </p>
            </div>
        </section>
    );
}