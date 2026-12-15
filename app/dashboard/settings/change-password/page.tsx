
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import api from "@/api/api";
import { toast } from "sonner";

import {
    ArrowLeft,
    LockKeyhole,
    Eye,
    EyeOff,
    Loader2,
    Save,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ChangePasswordPage() {
    const router = useRouter();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);

    const handleChangePassword = async () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            toast.error("Please fill in all password fields");
            return;
        }

        if (newPassword.length < 6) {
            toast.error("New password must be at least 6 characters");
            return;
        }

        if (newPassword.length > 128) {
            toast.error("Password cannot exceed 128 characters");
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error("New password and confirm password do not match");
            return;
        }

        if (currentPassword === newPassword) {
            toast.error("New password must be different from current password");
            return;
        }

        try {
            setLoading(true);

            const response = await api.patch("/settings/change-password", {
                currentPassword,
                newPassword,
            });

            if (response.data.success) {
                toast.success(
                    response.data.message || "Password changed successfully"
                );

                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");

                router.push("/dashboard/settings");
            } else {
                toast.error(
                    response.data.message || "Failed to change password"
                );
            }
        } catch (error) {
            console.error("Change password error:", error);

            if (axios.isAxiosError(error)) {
                toast.error(
                    error.response?.data?.message ||
                    (error.code === "ERR_NETWORK"
                        ? "Unable to connect to server. Please try again."
                        : "Failed to change password. Please try again.")
                );
            } else {
                toast.error(
                    "An unexpected error occurred while changing password."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen space-y-8 text-[#F1F5F9]">

            {/* Header */}
            <div>
                <Button
                    variant="ghost"
                    onClick={() => router.push("/dashboard/settings")}
                    className="mb-4 -ml-3 text-[#94A3B8] hover:bg-[#202F3A] hover:text-white"
                >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Settings
                </Button>

                <h1 className="text-2xl font-bold tracking-tight">
                    Change Password
                </h1>

                <p className="mt-1 text-sm text-[#94A3B8]">
                    Update your password to keep your account secure.
                </p>
            </div>

            {/* Password Form */}
            <section className="max-w-2xl rounded-xl border border-[#30414C] bg-[#182630] p-5 sm:p-7">

                <div className="mb-7 flex items-center gap-3">
                    <div className="rounded-lg bg-[#E5BD78]/10 p-3">
                        <LockKeyhole className="h-6 w-6 text-[#E5BD78]" />
                    </div>

                    <div>
                        <h2 className="font-semibold">
                            Password Information
                        </h2>
                        <p className="text-sm text-[#94A3B8]">
                            Enter your current password and choose a new one.
                        </p>
                    </div>
                </div>

                <div className="space-y-5">

                    {/* Current Password */}
                    <div className="space-y-2">
                        <Label className="text-[#CBD5E1]">
                            Current Password
                        </Label>

                        <div className="relative">
                            <Input
                                type={showCurrentPassword ? "text" : "password"}
                                value={currentPassword}
                                onChange={(e) =>
                                    setCurrentPassword(e.target.value)
                                }
                                placeholder="Enter current password"
                                autoComplete="current-password"
                                className="border-[#30414C] bg-[#101820] pr-11 text-white"
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowCurrentPassword(!showCurrentPassword)
                                }
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white"
                                aria-label="Toggle current password visibility"
                            >
                                {showCurrentPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* New Password */}
                    <div className="space-y-2">
                        <Label className="text-[#CBD5E1]">
                            New Password
                        </Label>

                        <div className="relative">
                            <Input
                                type={showNewPassword ? "text" : "password"}
                                value={newPassword}
                                onChange={(e) =>
                                    setNewPassword(e.target.value)
                                }
                                placeholder="Enter new password"
                                autoComplete="new-password"
                                className="border-[#30414C] bg-[#101820] pr-11 text-white"
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowNewPassword(!showNewPassword)
                                }
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white"
                                aria-label="Toggle new password visibility"
                            >
                                {showNewPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>

                        <p className="text-xs text-[#94A3B8]">
                            Password must contain at least 6 characters.
                        </p>
                    </div>

                    {/* Confirm Password */}
                    <div className="space-y-2">
                        <Label className="text-[#CBD5E1]">
                            Confirm New Password
                        </Label>

                        <div className="relative">
                            <Input
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                                placeholder="Confirm new password"
                                autoComplete="new-password"
                                className="border-[#30414C] bg-[#101820] pr-11 text-white"
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowConfirmPassword(!showConfirmPassword)
                                }
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white"
                                aria-label="Toggle confirm password visibility"
                            >
                                {showConfirmPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </div>

                </div>

                {/* Actions */}
                <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <Button
                        variant="outline"
                        onClick={() => router.push("/dashboard/settings")}
                        disabled={loading}
                        className="border-[#30414C] text-white hover:bg-[#202F3A]"
                    >
                        Cancel
                    </Button>

                    <Button
                        onClick={handleChangePassword}
                        disabled={loading}
                        className="bg-[#45D6A5] text-[#101820] hover:bg-[#45D6A5]/90"
                    >
                        {loading ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Save className="mr-2 h-4 w-4" />
                        )}
                        Update Password
                    </Button>
                </div>

            </section>
        </div>
    );
}
