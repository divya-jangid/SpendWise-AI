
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
        <div className="min-h-screen flex flex-col lg:flex-row bg-[#faf8ff]">

            {/* Left Branding Panel */}
            <div className="relative lg:w-[45%] bg-[#25164d] text-white px-8 py-10 lg:px-12 lg:py-12 flex flex-col justify-between overflow-hidden">

                <div className="absolute -top-24 -right-24 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl" />
                <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl" />

                <div className="relative z-10">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center">
                            <Wallet size={25} />
                        </div>
                        <span className="text-2xl font-bold tracking-tight">
                            SpendWise AI
                        </span>
                    </div>

                    <div className="mt-16 lg:mt-24 max-w-md">
                        <span className="text-purple-300 text-sm font-semibold tracking-wider uppercase">
                            Account Security
                        </span>

                        <h1 className="text-3xl lg:text-4xl font-bold mt-4 leading-tight">
                            Secure your finances with confidence.
                        </h1>

                        <p className="text-purple-200/80 mt-5 leading-relaxed">
                            Create a strong password to keep your financial
                            information safe and secure.
                        </p>
                    </div>

                    <div className="mt-12 space-y-5 max-w-md">

                        <div className="bg-white/10 border border-white/10 rounded-2xl p-5 flex gap-4">
                            <div className="w-11 h-11 shrink-0 rounded-xl bg-purple-400/20 flex items-center justify-center">
                                <ShieldCheck size={23} className="text-purple-200" />
                            </div>
                            <div>
                                <h3 className="font-semibold">Secure Account</h3>
                                <p className="text-sm text-purple-200/70 mt-1">
                                    Your financial data stays protected.
                                </p>
                            </div>
                        </div>

                        <div className="bg-white/10 border border-white/10 rounded-2xl p-5 flex gap-4">
                            <div className="w-11 h-11 shrink-0 rounded-xl bg-purple-400/20 flex items-center justify-center">
                                <TrendingUp size={23} className="text-purple-200" />
                            </div>
                            <div>
                                <h3 className="font-semibold">Smart Financial Tracking</h3>
                                <p className="text-sm text-purple-200/70 mt-1">
                                    Stay in control of your spending.
                                </p>
                            </div>
                        </div>

                    </div>
                </div>

                <div className="relative z-10 mt-12 lg:mt-16 flex items-center gap-2 text-sm text-purple-200/60">
                    <Sparkles size={16} />
                    <span>Smart Money. Better Decisions.</span>
                </div>
            </div>

            {/* Right Form Panel */}
            <div className="flex-1 flex items-center justify-center px-6 py-12 sm:px-10 lg:px-16">

                <div className="w-full max-w-md">

                    <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mb-7">
                        <LockKeyhole size={27} />
                    </div>

                    <h2 className="text-3xl font-bold text-[#25164d]">
                        Reset Password
                    </h2>

                    <p className="text-gray-500 mt-3 leading-relaxed">
                        Create a new password for your SpendWise AI account.
                        Choose a strong password that you haven't used before.
                    </p>

                    {!token ? (
                        <div className="mt-8">
                            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600">
                                This password reset link is invalid or missing.
                                Please request a new reset link.
                            </div>

                            <button
                                type="button"
                                onClick={() => router.push("/account/forgot-password")}
                                className="mt-6 w-full bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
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
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    New Password
                                </label>

                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter new password"
                                        autoComplete="new-password"
                                        {...register("password")}
                                        className="w-full px-4 py-3.5 pr-12 rounded-xl border border-gray-200 bg-white text-gray-800 outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple-700"
                                    >
                                        {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                    </button>
                                </div>

                                {errors.password && (
                                    <p className="text-red-500 text-xs mt-2">
                                        {errors.password.message}
                                    </p>
                                )}

                                <p className="text-xs text-gray-400 mt-2">
                                    Minimum 6 characters required.
                                </p>
                            </div>

                            {/* Confirm Password */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Confirm New Password
                                </label>

                                <div className="relative">
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="Confirm new password"
                                        autoComplete="new-password"
                                        {...register("confirmPassword")}
                                        className="w-full px-4 py-3.5 pr-12 rounded-xl border border-gray-200 bg-white text-gray-800 outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple-700"
                                    >
                                        {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                    </button>
                                </div>

                                {errors.confirmPassword && (
                                    <p className="text-red-500 text-xs mt-2">
                                        {errors.confirmPassword.message}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-200"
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

                    <div className="mt-8 pt-6 border-t border-gray-100">
                        <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                            <Check size={16} className="text-green-600" />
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
                <div className="min-h-screen flex items-center justify-center bg-[#faf8ff] text-gray-500">
                    Loading...
                </div>
            }
        >
            <ResetPasswordForm />
        </Suspense>
    );
}
