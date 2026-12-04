"use client";

import { useState } from "react";
import Link from "next/link";
import {
    Wallet,
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck,
    TrendingUp,
    Sparkles,
    ChartNoAxesCombined,
    Mail,
    Lock,
} from "lucide-react";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import type { z } from "zod";

import { loginSchema } from "@/lib/validations/authvalidation";

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
    const [showPassword, setShowPassword] = useState(false);

    const router = useRouter();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    const onSubmit = async (formData: LoginFormData) => {
        try {
            const result = await signIn("credentials", {
                email: formData.email,
                password: formData.password,
                redirect: false,
            });

            if (result?.error) {
                toast.error("Invalid email or password");
                return;
            }

            toast.success("Login successful!");

            router.push("/dashboard");
            router.refresh();

        } catch (error) {
            console.error("Login Error:", error);
            toast.error("Something went wrong. Please try again.");
        }
    };

    return (
        <main className="min-h-svh w-full bg-[#101820] p-3 sm:p-4 lg:h-svh lg:min-h-0 lg:overflow-hidden lg:p-5">
            <div className="mx-auto grid min-h-[calc(100svh-1.5rem)] w-full max-w-[1400px] overflow-hidden rounded-[22px] border border-[#30414C] bg-[#182630] shadow-[0_20px_80px_rgba(0,0,0,0.28)] sm:min-h-[calc(100svh-2rem)] lg:h-[calc(100svh-2.5rem)] lg:min-h-0 lg:grid-cols-[0.92fr_1.08fr] lg:rounded-[28px]">

                {/* LEFT PANEL */}
                <section className="relative flex min-h-[290px] flex-col justify-between overflow-hidden bg-[#182E31] px-5 py-6 text-[#F1F5F9] sm:min-h-[320px] sm:px-8 sm:py-8 md:px-10 lg:min-h-0 lg:px-8 lg:py-7 xl:px-12 xl:py-9">

                    {/* Background decoration */}
                    <div className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full border border-[#45D6A5]/10" />
                    <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full border border-[#45D6A5]/10" />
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
                        <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-[#45D6A5]/20 bg-[#45D6A5]/10 px-3 py-1.5 text-xs font-medium text-[#8CE8C6] sm:text-sm">
                            <Sparkles size={14} className="shrink-0" />
                            <span>Your smarter financial journey continues</span>
                        </div>

                        <h1 className="max-w-xl text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.12] tracking-tight">
                            Welcome back to
                            <span className="block text-[#45D6A5]">
                                smarter finances.
                            </span>
                        </h1>

                        <p className="mt-4 max-w-md text-sm leading-6 text-[#B5C8C7] sm:text-base sm:leading-7">
                            Stay on top of your expenses, understand your spending patterns
                            and make every financial decision count.
                        </p>

                        {/* Feature cards */}
                        <div className="mt-6 grid max-w-md grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:mt-7 sm:gap-4">
                            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3.5 sm:p-4">
                                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[#45D6A5]/10 text-[#45D6A5]">
                                    <ChartNoAxesCombined size={17} />
                                </div>

                                <p className="text-sm font-semibold sm:text-base">
                                    Smart Analytics
                                </p>

                                <p className="mt-1 text-xs leading-5 text-[#A8B9B8]">
                                    Track every expense easily
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3.5 sm:p-4">
                                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[#82AFFF]/10 text-[#82AFFF]">
                                    <TrendingUp size={17} />
                                </div>

                                <p className="text-sm font-semibold sm:text-base">
                                    AI Insights
                                </p>

                                <p className="mt-1 text-xs leading-5 text-[#A8B9B8]">
                                    Make smarter money choices
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="relative z-10 flex shrink-0 items-center gap-2 border-t border-white/10 pt-4 text-xs text-[#A8B9B8] sm:pt-5 sm:text-sm">
                        <ShieldCheck size={16} className="shrink-0 text-[#45D6A5]" />
                        <span>Your financial data stays private and secure.</span>
                    </div>
                </section>

                {/* RIGHT PANEL */}
                <section className="flex min-w-0 items-center justify-center bg-[#182630] px-5 py-8 sm:px-9 sm:py-10 md:px-14 lg:min-h-0 lg:px-7 lg:py-3 xl:px-12 2xl:px-16">
                    <div className="w-full max-w-[440px]">

                        {/* Heading */}
                        <div className="mb-6 sm:mb-7 lg:mb-6">
                            <p className="mb-1 text-xs font-semibold tracking-[0.12em] text-[#45D6A5] sm:text-sm">
                                WELCOME BACK
                            </p>

                            <h2 className="text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-3xl">
                                Sign in to your account
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-[#94A3B8] sm:text-[15px]">
                                Enter your details to access your SpendWise dashboard.
                            </p>
                        </div>

                        {/* Login Form */}
                        <form
                            onSubmit={handleSubmit(onSubmit)}
                            noValidate
                            className="space-y-4 lg:space-y-3"
                        >

                            {/* EMAIL */}
                            <div>
                                <label
                                    htmlFor="login-email"
                                    className="mb-1.5 block text-sm font-semibold text-[#DCE5EC]"
                                >
                                    Email address
                                </label>

                                <div className="relative">
                                    <Mail className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#94A3B8]" />

                                    <input
                                        id="login-email"
                                        type="email"
                                        placeholder="you@example.com"
                                        autoComplete="email"
                                        {...register("email")}
                                        className="h-12 w-full rounded-xl border border-[#30414C] bg-[#202F3A] pl-11 pr-4 text-sm text-[#F1F5F9] outline-none transition placeholder:text-[#718493] focus:border-[#45D6A5] focus:bg-[#22343F] focus:ring-4 focus:ring-[#45D6A5]/10"
                                    />
                                </div>

                                {errors.email && (
                                    <p className="mt-1 text-xs text-[#FB8585]">
                                        {errors.email.message}
                                    </p>
                                )}
                            </div>

                            {/* PASSWORD */}
                            <div>
                                <div className="mb-1.5 flex items-center justify-between gap-2">
                                    <label
                                        htmlFor="login-password"
                                        className="block text-sm font-semibold text-[#DCE5EC]"
                                    >
                                        Password
                                    </label>

                                    <Link
                                        href="/account/forgot-password"
                                        className="text-xs font-semibold text-[#45D6A5] transition hover:text-[#8CE8C6] sm:text-sm"
                                    >
                                        Forgot password?
                                    </Link>
                                </div>

                                <div className="relative">
                                    <Lock className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#94A3B8]" />

                                    <input
                                        id="login-password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        {...register("password")}
                                        className="h-12 w-full rounded-xl border border-[#30414C] bg-[#202F3A] pl-11 pr-12 text-sm text-[#F1F5F9] outline-none transition placeholder:text-[#718493] focus:border-[#45D6A5] focus:bg-[#22343F] focus:ring-4 focus:ring-[#45D6A5]/10"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] transition hover:text-[#45D6A5]"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>

                                {errors.password && (
                                    <p className="mt-1 text-xs text-[#FB8585]">
                                        {errors.password.message}
                                    </p>
                                )}
                            </div>

                            {/* GOOGLE LOGIN */}
                            <button
                                onClick={() => signIn("google", { redirectTo: "/dashboard" })}
                                type="button"
                                className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#30414C] bg-[#202F3A] text-sm font-semibold text-[#DCE5EC] transition hover:border-[#82AFFF]/50 hover:bg-[#263844]"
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

                            {/* DIVIDER */}
                            <div className="flex items-center gap-3">
                                <div className="h-px flex-1 bg-[#30414C]" />

                                <span className="whitespace-nowrap text-[10px] font-medium tracking-wide text-[#718493] sm:text-xs">
                                    OR CONTINUE WITH EMAIL
                                </span>

                                <div className="h-px flex-1 bg-[#30414C]" />
                            </div>

                            {/* SIGN IN */}
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#45D6A5] text-sm font-bold text-[#10231F] shadow-lg shadow-[#45D6A5]/10 transition hover:-translate-y-0.5 hover:bg-[#62E2B7] disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {isSubmitting ? "Signing In..." : "Sign In"}

                                {!isSubmitting && <ArrowRight size={17} />}
                            </button>
                        </form>

                        {/* SIGNUP LINK */}
                        <p className="mt-6 text-center text-sm text-[#94A3B8]">
                            Don't have an account?{" "}
                            <Link
                                href="/account/signup"
                                className="font-semibold text-[#45D6A5] transition hover:text-[#8CE8C6]"
                            >
                                Create account
                            </Link>
                        </p>

                        {/* SECURITY */}
                        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[#718493]">
                            <ShieldCheck size={15} className="text-[#45D6A5]" />
                            <span>Secure login · Your data is protected</span>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}
