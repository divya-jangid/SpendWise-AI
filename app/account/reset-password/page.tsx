"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { isAxiosError } from "axios";
import {
    Wallet,
    Eye,
    EyeOff,
    LockKeyhole,
    ShieldCheck,
    TrendingUp,
    Sparkles,
    ArrowRight,
    Check,
} from "lucide-react";

import api from "@/api/api";
import {
    resetPasswordSchema,
} from "@/lib/validations/authvalidation";

type ResetPasswordFormValues = {
    password: string;
    confirmPassword: string;
};

function ResetPasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const token = searchParams.get("token");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ResetPasswordFormValues>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            password: "",
            confirmPassword: "",
        },
    });

    const onSubmit = async (data: ResetPasswordFormValues) => {
        if (!token) {
            toast.error("Invalid or missing reset link.");
            return;
        }

        try {
            const response = await api.post("/reset-password", {
                token,
                password: data.password,
                confirmPassword: data.confirmPassword,
            });

            toast.success(
                response.data.message || "Password reset successfully!"
            );

            router.push("/account/login");
        } catch (error) {
            if (isAxiosError(error)) {
                toast.error(
                    error.response?.data?.message ||
                    "Unable to reset password. Please try again."
                );
            } else {
                toast.error("Something went wrong. Please try again.");
            }
        }
    };

    return (
        <div className="min-h-screen flex flex-col lg:flex-row bg-[#101820]">

            {/* Left Branding Panel */}
            <div className="relative lg:w-[45%] bg-[#182E31] text-[#F1F5F9] px-8 py-10 lg:px-12 lg:py-12 flex flex-col justify-between overflow-hidden">

                <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 bg-[#45D6A5]/10 rounded-full blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 bg-[#82AFFF]/10 rounded-full blur-3xl" />

                <div className="relative z-10">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl border border-[#45D6A5]/20 bg-[#45D6A5]/10 text-[#45D6A5] flex items-center justify-center">
                            <Wallet size={25} />
                        </div>
                        <span className="text-2xl font-bold tracking-tight">
                            SpendWise <span className="text-[#45D6A5]">AI</span>
                        </span>
                    </div>

                    <div className="mt-16 lg:mt-24 max-w-md">
                        <span className="text-[#45D6A5] text-sm font-semibold tracking-wider uppercase">
                            Account Security
                        </span>

                        <h1 className="text-3xl lg:text-4xl font-bold mt-4 leading-tight">
                            Secure your finances with confidence.
                        </h1>

                        <p className="text-[#B5C8C7] mt-5 leading-relaxed">
                            Create a strong password to keep your financial
                            information safe and secure.
                        </p>
                    </div>

                    <div className="mt-12 space-y-5 max-w-md">

                        <div className="bg-white/[0.04] border border-white/[0.08] rounded-2xl p-5 flex gap-4">
                            <div className="w-11 h-11 shrink-0 rounded-xl bg-[#45D6A5]/10 flex items-center justify-center">
                                <ShieldCheck size={23} className="text-[#45D6A5]" />
                            </div>
                            <div>
                                <h3 className="font-semibold">Secure Account</h3>
                                <p className="text-sm text-[#A8B9B8] mt-1">
                                    Your financial data stays protected.
                                </p>
                            </div>
                        </div>

                        <div className="bg-white/[0.04] border border-white/[0.08] rounded-2xl p-5 flex gap-4">
                            <div className="w-11 h-11 shrink-0 rounded-xl bg-[#82AFFF]/10 flex items-center justify-center">
                                <TrendingUp size={23} className="text-[#82AFFF]" />
                            </div>
                            <div>
                                <h3 className="font-semibold">Smart Financial Tracking</h3>
                                <p className="text-sm text-[#A8B9B8] mt-1">
                                    Stay in control of your spending.
                                </p>
                            </div>
                        </div>

                    </div>
                </div>

                <div className="relative z-10 mt-12 lg:mt-16 flex items-center gap-2 text-sm text-[#A8B9B8]">
                    <Sparkles size={16} className="text-[#45D6A5]" />
                    <span>Smart Money. Better Decisions.</span>
                </div>
            </div>

            {/* Right Form Panel */}
            <div className="flex-1 flex items-center justify-center bg-[#182630] px-6 py-12 sm:px-10 lg:px-16">

                <div className="w-full max-w-md">

                    <div className="w-14 h-14 rounded-2xl border border-[#45D6A5]/20 bg-[#45D6A5]/10 text-[#45D6A5] flex items-center justify-center mb-7">
                        <LockKeyhole size={27} />
                    </div>

                    <h2 className="text-3xl font-bold text-[#F1F5F9]">
                        Reset Password
                    </h2>

                    <p className="text-[#94A3B8] mt-3 leading-relaxed">
                        Create a new password for your SpendWise AI account.
                        Choose a strong password that you haven't used before.
                    </p>

                    {!token ? (
                        <div className="mt-8">
                            <div className="bg-[#3A252B] border border-[#FB8585]/20 rounded-xl p-4 text-sm text-[#FFAAAA]">
                                This password reset link is invalid or missing.
                                Please request a new reset link.
                            </div>

                            <button
                                type="button"
                                onClick={() => router.push("/account/forgot-password")}
                                className="mt-6 w-full bg-[#45D6A5] hover:bg-[#62E2B7] text-[#10231F] font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
                            >
                                Request New Reset Link
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    ) : (
                        <form
                            onSubmit={handleSubmit(onSubmit)}
                            className="mt-8 space-y-5"
                        >

                            {/* New Password */}
                            <div>
                                <label className="block text-sm font-semibold text-[#DCE5EC] mb-2">
                                    New Password
                                </label>

                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter new password"
                                        autoComplete="new-password"
                                        {...register("password")}
                                        className="w-full px-4 py-3.5 pr-12 rounded-xl border border-[#30414C] bg-[#202F3A] text-[#F1F5F9] placeholder:text-[#718493] outline-none focus:border-[#45D6A5] focus:ring-4 focus:ring-[#45D6A5]/10 transition-all"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#45D6A5]"
                                    >
                                        {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                    </button>
                                </div>

                                {errors.password && (
                                    <p className="text-[#FB8585] text-xs mt-2">
                                        {errors.password.message}
                                    </p>
                                )}

                                <p className="text-xs text-[#718493] mt-2">
                                    Minimum 6 characters required.
                                </p>
                            </div>

                            {/* Confirm Password */}
                            <div>
                                <label className="block text-sm font-semibold text-[#DCE5EC] mb-2">
                                    Confirm New Password
                                </label>

                                <div className="relative">
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="Confirm new password"
                                        autoComplete="new-password"
                                        {...register("confirmPassword")}
                                        className="w-full px-4 py-3.5 pr-12 rounded-xl border border-[#30414C] bg-[#202F3A] text-[#F1F5F9] placeholder:text-[#718493] outline-none focus:border-[#45D6A5] focus:ring-4 focus:ring-[#45D6A5]/10 transition-all"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#45D6A5]"
                                    >
                                        {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                    </button>
                                </div>

                                {errors.confirmPassword && (
                                    <p className="text-[#FB8585] text-xs mt-2">
                                        {errors.confirmPassword.message}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-[#45D6A5] hover:bg-[#62E2B7] disabled:opacity-60 disabled:cursor-not-allowed text-[#10231F] font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#45D6A5]/10"
                            >
                                {isSubmitting ? (
                                    "Resetting Password..."
                                ) : (
                                    <>
                                        Reset Password
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>

                        </form>
                    )}

                    <div className="mt-8 pt-6 border-t border-[#30414C]">
                        <div className="flex items-center justify-center gap-2 text-sm text-[#94A3B8]">
                            <Check size={16} className="text-[#45D6A5]" />
                            Secure password reset with SpendWise AI
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen flex items-center justify-center bg-[#101820] text-[#94A3B8]">
                    Loading...
                </div>
            }
        >
            <ResetPasswordForm />
        </Suspense>
    );
}
