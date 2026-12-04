"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { isAxiosError } from "axios";
import type { z } from "zod";

import api from "@/api/api";
import { forgotPasswordSchema } from "@/lib/validations/authvalidation";

import {
    Wallet,
    ArrowRight,
    ShieldCheck,
    TrendingUp,
    Sparkles,
    ChartNoAxesCombined,
    Mail,
    ArrowLeft,
    CheckCircle2,
} from "lucide-react";

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {

    const [emailSent, setEmailSent] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ForgotPasswordFormData>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: {
            email: "",
        },
    });

    const onSubmit = async (formData: ForgotPasswordFormData) => {
        try {
            const response = await api.post("/forgot-password", {
                email: formData.email,
            });

            toast.success(response.data.message || "Reset link sent successfully!");

            setEmailSent(true);

        } catch (error: unknown) {
            if (isAxiosError(error)) {
                toast.error(
                    error.response?.data?.message ||
                    "Unable to send reset link. Please try again."
                );
            } else {
                toast.error("Something went wrong. Please try again.");
            }
        }
    };

    return (
        <main className="min-h-svh w-full bg-[#101820] p-3 sm:p-4 lg:h-svh lg:min-h-0 lg:overflow-hidden lg:p-5">
            <div className="mx-auto grid min-h-[calc(100svh-1.5rem)] w-full max-w-[1400px] overflow-hidden rounded-[22px] border border-[#30414C] bg-[#182630] shadow-[0_20px_80px_rgba(0,0,0,0.28)] sm:min-h-[calc(100svh-2rem)] lg:h-[calc(100svh-2.5rem)] lg:min-h-0 lg:grid-cols-[0.92fr_1.08fr] lg:rounded-[28px]">

                {/* LEFT PANEL */}
                <section className="relative flex min-h-[290px] flex-col justify-between overflow-hidden bg-[#182E31] px-5 py-6 text-[#F1F5F9] sm:min-h-[320px] sm:px-8 sm:py-8 md:px-10 lg:min-h-0 lg:px-8 lg:py-7 xl:px-12 xl:py-9">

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

                    {/* Main Content */}
                    <div className="relative z-10 my-7 sm:my-9 lg:my-5">

                        <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-[#45D6A5]/20 bg-[#45D6A5]/10 px-3 py-1.5 text-xs font-medium text-[#8CE8C6] sm:text-sm">
                            <Sparkles size={14} />
                            <span>Smarter money decisions start here</span>
                        </div>

                        <h1 className="max-w-xl text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.12] tracking-tight">
                            Take control of
                            <span className="block text-[#45D6A5]">
                                your finances.
                            </span>
                        </h1>

                        <p className="mt-4 max-w-md text-sm leading-6 text-[#B5C8C7] sm:text-base sm:leading-7">
                            Understand your spending, track inflation and build better
                            financial habits with your personal AI-powered money companion.
                        </p>

                        {/* Feature Cards */}
                        <div className="mt-6 grid max-w-md grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:mt-7 sm:gap-4">

                            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3.5 sm:p-4">
                                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[#45D6A5]/10 text-[#45D6A5]">
                                    <ChartNoAxesCombined size={17} />
                                </div>

                                <p className="text-sm font-semibold sm:text-base">
                                    Smart Analytics
                                </p>

                                <p className="mt-1 text-xs leading-5 text-[#A8B9B8]">
                                    Know where your money goes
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
                                    Discover smarter ways to save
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

                        {emailSent ? (

                            /* SUCCESS STATE */
                            <div className="text-center">

                                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#45D6A5]/20 bg-[#45D6A5]/10 text-[#45D6A5]">
                                    <CheckCircle2 size={32} />
                                </div>

                                <h2 className="text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-3xl">
                                    Check your email
                                </h2>

                                <p className="mt-3 text-sm leading-6 text-[#94A3B8] sm:text-[15px]">
                                    If an account exists with this email, you will receive
                                    a password reset link shortly.
                                </p>

                                <p className="mt-3 text-sm text-[#94A3B8]">
                                    Please check your inbox and spam folder.
                                </p>

                                <Link
                                    href="/account/login"
                                    className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#45D6A5] text-sm font-bold text-[#10231F] shadow-lg shadow-[#45D6A5]/10 transition hover:bg-[#62E2B7]"
                                >
                                    Back to Sign In
                                    <ArrowRight size={17} />
                                </Link>

                            </div>

                        ) : (

                            <>
                                {/* Heading */}
                                <div className="mb-6">

                                    <p className="mb-1 text-xs font-semibold tracking-[0.12em] text-[#45D6A5] sm:text-sm">
                                        ACCOUNT RECOVERY
                                    </p>

                                    <h2 className="text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-3xl">
                                        Forgot your password?
                                    </h2>

                                    <p className="mt-2 text-sm leading-6 text-[#94A3B8] sm:text-[15px]">
                                        No worries! Enter your registered email address
                                        and we&apos;ll send you a link to reset your password.
                                    </p>

                                </div>

                                {/* Forgot Password Form */}
                                <form
                                    onSubmit={handleSubmit(onSubmit)}
                                    noValidate
                                    className="space-y-4"
                                >

                                    <div>

                                        <label
                                            htmlFor="forgot-email"
                                            className="mb-1.5 block text-sm font-semibold text-[#DCE5EC]"
                                        >
                                            Email address
                                        </label>

                                        <div className="relative">

                                            <Mail className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#94A3B8]" />

                                            <input
                                                id="forgot-email"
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

                                    {/* Submit */}
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#45D6A5] text-sm font-bold text-[#10231F] shadow-lg shadow-[#45D6A5]/10 transition hover:-translate-y-0.5 hover:bg-[#62E2B7] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
                                    >
                                        {isSubmitting ? "Sending Reset Link..." : "Send Reset Link"}

                                        {!isSubmitting && (
                                            <ArrowRight
                                                size={17}
                                                className="transition-transform group-hover:translate-x-1"
                                            />
                                        )}
                                    </button>

                                </form>

                                {/* Back to Login */}
                                <Link
                                    href="/account/login"
                                    className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-[#45D6A5] transition hover:text-[#8CE8C6]"
                                >
                                    <ArrowLeft size={16} />
                                    Back to Sign In
                                </Link>

                                {/* Security */}
                                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#718493]">
                                    <ShieldCheck size={15} className="text-[#45D6A5]" />
                                    <span>Your account security is our priority.</span>
                                </div>

                            </>
                        )}

                    </div>
                </section>
            </div>
        </main>
    );
}
