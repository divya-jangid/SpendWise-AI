
"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { isAxiosError } from "axios";
import { signIn } from "next-auth/react";
import type { z } from "zod";
import { useRouter } from "next/navigation";

import api from "@/api/api";
import { signupSchema } from "@/lib/validations/authvalidation";

import {
    Wallet,
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck,
    TrendingUp,
    Sparkles,
    ChartNoAxesCombined,
    Check,
    Mail,
    Lock,
    UserRound,
} from "lucide-react";

type SignupFormData = z.infer<typeof signupSchema>;

export default function SignupPage() {
    const router = useRouter();

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<SignupFormData>({
        resolver: zodResolver(signupSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
        },
    });

    const onSubmit = async (formData: SignupFormData) => {
        try {
            const response = await api.post("/signup", {
                name: formData.name,
                email: formData.email,
                password: formData.password,
            });

            toast.success(
                response.data.message || "Account created successfully!"
            );

            reset();

            setTimeout(() => {
                router.push("/account/login");
            }, 1000);

        } catch (error: unknown) {
            if (isAxiosError(error)) {
                toast.error(
                    error.response?.data?.message ||
                    "Signup failed. Please try again."
                );
            } else {
                toast.error("Something went wrong. Please try again.");
            }
        }
    };

    return (
        <main className="min-h-svh w-full bg-[#101820] p-3 sm:p-4 lg:h-svh lg:min-h-0 lg:overflow-hidden lg:p-5">
            <div className="mx-auto grid min-h-[calc(100svh-1.5rem)] w-full max-w-[1400px] overflow-hidden rounded-[22px] border border-[#30414C] bg-[#182630] shadow-2xl shadow-black/30 sm:min-h-[calc(100svh-2rem)] lg:h-[calc(100svh-2.5rem)] lg:min-h-0 lg:grid-cols-[0.92fr_1.08fr] lg:rounded-[28px]">

                {/* LEFT PANEL */}
                <section className="relative flex min-h-[290px] flex-col justify-between overflow-hidden bg-[#182E31] px-5 py-6 text-[#F1F5F9] sm:min-h-[320px] sm:px-8 sm:py-8 md:px-10 lg:min-h-0 lg:px-8 lg:py-7 xl:px-12 xl:py-9">

                    {/* Background decoration */}
                    <div className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full border border-[#45D6A5]/15" />
                    <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full border border-[#45D6A5]/15" />
                    <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#45D6A5]/10 blur-3xl" />

                    {/* Logo */}
                    <div className="relative z-10 shrink-0">
                        <Link href="/" className="inline-flex items-center gap-2.5">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#45D6A5]/20 bg-[#45D6A5]/10 text-[#45D6A5]">
                                <Wallet size={21} />
                            </div>

                            <span className="text-xl font-bold tracking-tight sm:text-2xl">
                                SpendWise<span className="text-[#45D6A5]"> AI</span>
                            </span>
                        </Link>
                    </div>

                    {/* Main content */}
                    <div className="relative z-10 my-7 sm:my-9 lg:my-5">
                        <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-[#45D6A5]/20 bg-[#45D6A5]/[0.07] px-3 py-1.5 text-xs font-medium text-[#45D6A5] sm:text-sm">
                            <Sparkles size={14} className="shrink-0" />
                            <span>Smarter money decisions start here</span>
                        </div>

                        <h1 className="max-w-xl text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.12] tracking-tight">
                            Take control of
                            <span className="block text-[#45D6A5]">
                                your finances.
                            </span>
                        </h1>

                        <p className="mt-4 max-w-md text-sm leading-6 text-[#A9BDB8] sm:text-base sm:leading-7">
                            Understand your spending, track inflation and build better
                            financial habits with your personal AI-powered money companion.
                        </p>

                        {/* Feature cards */}
                        <div className="mt-6 grid max-w-md grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:mt-7 sm:gap-4">
                            <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3.5 sm:p-4">
                                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[#45D6A5]/10 text-[#45D6A5]">
                                    <ChartNoAxesCombined size={17} />
                                </div>

                                <p className="text-sm font-semibold sm:text-base">
                                    Smart Analytics
                                </p>

                                <p className="mt-1 text-xs leading-5 text-[#A9BDB8]/70">
                                    Know where your money goes
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3.5 sm:p-4">
                                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[#82AFFF]/10 text-[#82AFFF]">
                                    <TrendingUp size={17} />
                                </div>

                                <p className="text-sm font-semibold sm:text-base">
                                    AI Insights
                                </p>

                                <p className="mt-1 text-xs leading-5 text-[#A9BDB8]/70">
                                    Discover smarter ways to save
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="relative z-10 flex shrink-0 items-center gap-2 border-t border-white/10 pt-4 text-xs text-[#A9BDB8]/70 sm:pt-5 sm:text-sm">
                        <ShieldCheck size={16} className="shrink-0 text-[#45D6A5]" />
                        <span>Your financial data stays private and secure.</span>
                    </div>
                </section>

                {/* RIGHT PANEL */}
                <section className="flex min-w-0 items-center justify-center bg-[#182630] px-5 py-8 sm:px-9 sm:py-10 md:px-14 lg:min-h-0 lg:px-7 lg:py-3 xl:px-12 2xl:px-16">
                    <div className="w-full max-w-[440px]">

                        {/* Heading */}
                        <div className="mb-5 sm:mb-6 lg:mb-4">
                            <p className="mb-1 text-xs font-semibold tracking-[0.12em] text-[#45D6A5] sm:text-sm">
                                GET STARTED FOR FREE
                            </p>

                            <h2 className="text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-3xl">
                                Create your account
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-[#94A3B8] sm:text-[15px]">
                                Start your journey towards smarter money management.
                            </p>
                        </div>

                        {/* Signup form */}
                        <form
                            onSubmit={handleSubmit(onSubmit)}
                            noValidate
                            className="space-y-3 lg:space-y-2.5"
                        >

                            {/* NAME */}
                            <div>
                                <label
                                    htmlFor="signup-name"
                                    className="mb-1.5 block text-sm font-semibold text-[#D8E1E8]"
                                >
                                    Full name
                                </label>

                                <div className="relative">
                                    <UserRound className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#718494]" />

                                    <input
                                        id="signup-name"
                                        type="text"
                                        placeholder="Enter your full name"
                                        autoComplete="name"
                                        {...register("name")}
                                        className="h-11 w-full rounded-xl border border-[#30414C] bg-[#202F3A] pl-11 pr-4 text-sm text-[#F1F5F9] outline-none transition placeholder:text-[#718494] focus:border-[#45D6A5] focus:bg-[#22343F] focus:ring-4 focus:ring-[#45D6A5]/10"
                                    />
                                </div>

                                {errors.name && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.name.message}
                                    </p>
                                )}
                            </div>

                            {/* EMAIL */}
                            <div>
                                <label
                                    htmlFor="signup-email"
                                    className="mb-1.5 block text-sm font-semibold text-[#D8E1E8]"
                                >
                                    Email address
                                </label>

                                <div className="relative">
                                    <Mail className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#718494]" />

                                    <input
                                        id="signup-email"
                                        type="email"
                                        placeholder="you@example.com"
                                        autoComplete="email"
                                        {...register("email")}
                                        className="h-11 w-full rounded-xl border border-[#30414C] bg-[#202F3A] pl-11 pr-4 text-sm text-[#F1F5F9] outline-none transition placeholder:text-[#718494] focus:border-[#45D6A5] focus:bg-[#22343F] focus:ring-4 focus:ring-[#45D6A5]/10"
                                    />
                                </div>

                                {errors.email && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.email.message}
                                    </p>
                                )}
                            </div>

                            {/* PASSWORD */}
                            <div>
                                <label
                                    htmlFor="signup-password"
                                    className="mb-1.5 block text-sm font-semibold text-[#D8E1E8]"
                                >
                                    Password
                                </label>

                                <div className="relative">
                                    <Lock className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#718494]" />

                                    <input
                                        id="signup-password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Create a password"
                                        autoComplete="new-password"
                                        {...register("password")}
                                        className="h-11 w-full rounded-xl border border-[#30414C] bg-[#202F3A] pl-11 pr-12 text-sm text-[#F1F5F9] outline-none transition placeholder:text-[#718494] focus:border-[#45D6A5] focus:bg-[#22343F] focus:ring-4 focus:ring-[#45D6A5]/10"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#718494] transition hover:text-[#45D6A5]"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>

                                {errors.password && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.password.message}
                                    </p>
                                )}
                            </div>

                            {/* CONFIRM PASSWORD */}
                            <div>
                                <label
                                    htmlFor="signup-confirm-password"
                                    className="mb-1.5 block text-sm font-semibold text-[#D8E1E8]"
                                >
                                    Confirm password
                                </label>

                                <div className="relative">
                                    <Lock className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#718494]" />

                                    <input
                                        id="signup-confirm-password"
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="Confirm your password"
                                        autoComplete="new-password"
                                        {...register("confirmPassword")}
                                        className="h-11 w-full rounded-xl border border-[#30414C] bg-[#202F3A] pl-11 pr-12 text-sm text-[#F1F5F9] outline-none transition placeholder:text-[#718494] focus:border-[#45D6A5] focus:bg-[#22343F] focus:ring-4 focus:ring-[#45D6A5]/10"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                                        aria-label={
                                            showConfirmPassword ? "Hide password" : "Show password"
                                        }
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#718494] transition hover:text-[#45D6A5]"
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff size={18} />
                                        ) : (
                                            <Eye size={18} />
                                        )}
                                    </button>
                                </div>

                                {errors.confirmPassword && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.confirmPassword.message}
                                    </p>
                                )}
                            </div>

                            {/* GOOGLE SIGNUP */}
                            <button
                                onClick={() => signIn("google", { redirectTo: "/dashboard" })}
                                type="button"
                                className="flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-[#30414C] bg-[#202F3A] text-sm font-semibold text-[#D8E1E8] transition hover:border-[#45D6A5]/40 hover:bg-[#263944]"
                            >
                                <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
                                    <path
                                        fill="#EA4335"
                                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                                        transform="translate(0 4)"
                                    />
                                    <path
                                        fill="#4285F4"
                                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.72 7.18l7.62 5.91c4.45-4.11 7.14-10.17 7.14-17.56Z"
                                    />
                                    <path
                                        fill="#FBBC05"
                                        d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z"
                                        transform="translate(0 -4)"
                                    />
                                    <path
                                        fill="#34A853"
                                        d="M24 48c6.47 0 11.91-2.13 15.88-5.89l-7.62-5.91c-2.12 1.42-4.83 2.27-8.26 2.27-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                                    />
                                </svg>

                                Continue with Google
                            </button>

                            {/* TERMS */}
                            <div className="flex items-start gap-2 pt-1">
                                <Check
                                    size={16}
                                    className="mt-0.5 shrink-0 text-[#45D6A5]"
                                />

                                <p className="text-xs leading-5 text-[#94A3B8]">
                                    By creating an account, you agree to our{" "}
                                    <Link
                                        href="/terms"
                                        className="font-semibold text-[#45D6A5] hover:underline"
                                    >
                                        Terms
                                    </Link>{" "}
                                    and{" "}
                                    <Link
                                        href="/privacy"
                                        className="font-semibold text-[#45D6A5] hover:underline"
                                    >
                                        Privacy Policy
                                    </Link>.
                                </p>
                            </div>

                            {/* SUBMIT */}
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#45D6A5] text-sm font-semibold text-[#101820] shadow-lg shadow-[#45D6A5]/10 transition hover:-translate-y-0.5 hover:bg-[#5BE2B5] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {isSubmitting ? "Creating Account..." : "Create Account"}

                                {!isSubmitting && (
                                    <ArrowRight
                                        size={17}
                                        className="transition-transform group-hover:translate-x-1"
                                    />
                                )}
                            </button>
                        </form>

                        {/* LOGIN LINK */}
                        <p className="mt-4 text-center text-sm text-[#94A3B8] sm:mt-5">
                            Already have an account?{" "}
                            <Link
                                href="/account/login"
                                className="font-semibold text-[#45D6A5] transition hover:text-[#5BE2B5]"
                            >
                                Sign in
                            </Link>
                        </p>

                        {/* SECURITY */}
                        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[#718494] sm:mt-5">
                            <ShieldCheck size={15} />
                            <span>Secure signup · Your data is protected</span>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}
