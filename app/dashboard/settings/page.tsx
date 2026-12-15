
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import api from "@/api/api";
import { toast } from "sonner";

import { useRouter } from "next/navigation";

import {
    UserRound,
    Wallet,
    ShieldCheck,
    SlidersHorizontal,
    Save,
    LockKeyhole,
    Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SettingsPage() {

    const router = useRouter();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [monthlyBudget, setMonthlyBudget] = useState("25000");
    const [currency, setCurrency] = useState("INR");

    const [loading, setLoading] = useState(true);
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingPreferences, setSavingPreferences] = useState(false);



    // Fetch current user settings
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await api.get("/settings");

                if (response.data.success) {
                    const user = response.data.user;

                    setName(user.name || "");
                    setEmail(user.email || "");
                    setMonthlyBudget(String(user.monthlyBudget ?? 25000));
                    setCurrency(user.currency || "INR");
                } else {
                    toast.error(
                        response.data.message || "Failed to load settings"
                    );
                }
            } catch (error) {
                console.error("Fetch settings error:", error);

                if (axios.isAxiosError(error)) {
                    toast.error(
                        error.response?.data?.message ||
                        (error.code === "ERR_NETWORK"
                            ? "Unable to connect to server. Please check your internet connection."
                            : "Failed to load settings. Please try again.")
                    );
                } else {
                    toast.error("An unexpected error occurred while loading settings.");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    // Update profile
    const handleProfileSave = async () => {
        if (!name.trim()) {
            toast.error("Please enter your name");
            return;
        }

        try {
            setSavingProfile(true);

            const response = await api.patch("/settings", {
                name: name.trim(),
            });

            if (response.data.success) {
                setName(response.data.user.name);
                toast.success(
                    response.data.message || "Profile updated successfully"
                );
            } else {
                toast.error(
                    response.data.message || "Failed to update profile"
                );
            }
        } catch (error) {
            console.error("Profile update error:", error);

            if (axios.isAxiosError(error)) {
                toast.error(
                    error.response?.data?.message ||
                    (error.code === "ERR_NETWORK"
                        ? "Unable to connect to server. Please try again."
                        : "Failed to update profile. Please try again.")
                );
            } else {
                toast.error("An unexpected error occurred while updating your profile.");
            }
        } finally {
            setSavingProfile(false);
        }
    };

    // Update financial preferences
    const handlePreferencesSave = async () => {
        const parsedBudget = Number(monthlyBudget);

        if (
            monthlyBudget.trim() === "" ||
            !Number.isFinite(parsedBudget) ||
            parsedBudget < 1
        ) {
            toast.error("Please enter a valid monthly budget");
            return;
        }

        try {
            setSavingPreferences(true);

            const response = await api.patch("/settings", {
                monthlyBudget: parsedBudget,
                currency,
            });

            if (response.data.success) {
                setMonthlyBudget(
                    String(response.data.user.monthlyBudget)
                );

                setCurrency(response.data.user.currency);

                toast.success(
                    response.data.message ||
                    "Financial preferences updated successfully"
                );
            } else {
                toast.error(
                    response.data.message ||
                    "Failed to update financial preferences"
                );
            }
        } catch (error) {
            console.error("Preferences update error:", error);

            if (axios.isAxiosError(error)) {
                toast.error(
                    error.response?.data?.message ||
                    (error.code === "ERR_NETWORK"
                        ? "Unable to connect to server. Please try again."
                        : "Failed to update financial preferences. Please try again.")
                );
            } else {
                toast.error("An unexpected error occurred while updating preferences.");
            }
        } finally {
            setSavingPreferences(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#45D6A5]" />
            </div>
        );
    }

    return (
        <div className="min-h-screen space-y-8 text-[#F1F5F9]">

            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight">
                    Settings
                </h1>
                <p className="mt-1 text-sm text-[#94A3B8]">
                    Manage your account preferences and financial settings.
                </p>
            </div>

            {/* Profile Settings */}
            <section className="rounded-xl border border-[#30414C] bg-[#182630] p-5 sm:p-6">
                <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-[#45D6A5]/10 p-2">
                        <UserRound className="h-5 w-5 text-[#45D6A5]" />
                    </div>

                    <div>
                        <h2 className="font-semibold">Profile Information</h2>
                        <p className="text-sm text-[#94A3B8]">
                            Manage your personal account details.
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label className="text-[#CBD5E1]">Full Name</Label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your name"
                            className="border-[#30414C] bg-[#101820] text-white"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label className="text-[#CBD5E1]">Email Address</Label>
                        <Input
                            value={email}
                            readOnly
                            className="border-[#30414C] bg-[#101820] text-[#94A3B8]"
                        />
                        <p className="text-xs text-[#94A3B8]">
                            Email address is managed by your account.
                        </p>
                    </div>
                </div>

                <div className="mt-5">
                    <Button
                        onClick={handleProfileSave}
                        disabled={savingProfile}
                        className="bg-[#45D6A5] text-[#101820] hover:bg-[#45D6A5]/90"
                    >
                        {savingProfile ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Save className="mr-2 h-4 w-4" />
                        )}
                        Save Profile
                    </Button>
                </div>
            </section>

            {/* Financial Preferences */}
            <section className="rounded-xl border border-[#30414C] bg-[#182630] p-5 sm:p-6">
                <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-[#82AFFF]/10 p-2">
                        <Wallet className="h-5 w-5 text-[#82AFFF]" />
                    </div>

                    <div>
                        <h2 className="font-semibold">Financial Preferences</h2>
                        <p className="text-sm text-[#94A3B8]">
                            Customize your budget and currency.
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label className="text-[#CBD5E1]">
                            Monthly Budget Limit
                        </Label>

                        <Input
                            type="number"
                            min="1"
                            value={monthlyBudget}
                            onChange={(e) => setMonthlyBudget(e.target.value)}
                            className="border-[#30414C] bg-[#101820] text-white"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label className="text-[#CBD5E1]">Currency</Label>

                        <select
                            value={currency}
                            onChange={(e) => setCurrency(e.target.value)}
                            className="h-10 w-full rounded-md border border-[#30414C] bg-[#101820] px-3 text-sm text-white"
                        >
                            <option value="INR">INR (₹) - Indian Rupee</option>
                            <option value="USD">USD ($) - US Dollar</option>
                            <option value="EUR">EUR (€) - Euro</option>
                            <option value="GBP">GBP (£) - British Pound</option>
                        </select>
                    </div>
                </div>

                <div className="mt-5">
                    <Button
                        onClick={handlePreferencesSave}
                        disabled={savingPreferences}
                        className="bg-[#45D6A5] text-[#101820] hover:bg-[#45D6A5]/90"
                    >
                        {savingPreferences ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Save className="mr-2 h-4 w-4" />
                        )}
                        Save Preferences
                    </Button>
                </div>
            </section>

            {/* Security Settings */}
            <section className="rounded-xl border border-[#30414C] bg-[#182630] p-5 sm:p-6">
                <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-[#E5BD78]/10 p-2">
                        <ShieldCheck className="h-5 w-5 text-[#E5BD78]" />
                    </div>

                    <div>
                        <h2 className="font-semibold">Security Settings</h2>
                        <p className="text-sm text-[#94A3B8]">
                            Keep your account secure.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <LockKeyhole className="h-5 w-5 text-[#94A3B8]" />

                        <div>
                            <p className="text-sm font-medium">Change Password</p>
                            <p className="text-xs text-[#94A3B8]">
                                Update your account password.
                            </p>
                        </div>
                    </div>

                    <Button
                        variant="outline"
                        onClick={() => router.push("/dashboard/settings/change-password")}
                        className="border-[#30414C] text-white hover:bg-[#202F3A]"
                    >
                        Change Password
                    </Button>
                </div>
            </section>

            {/* App Preferences */}
            <section className="rounded-xl border border-[#30414C] bg-[#182630] p-5 sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-lg bg-[#45D6A5]/10 p-2">
                        <SlidersHorizontal className="h-5 w-5 text-[#45D6A5]" />
                    </div>

                    <div>
                        <h2 className="font-semibold">App Preferences</h2>
                        <p className="text-sm text-[#94A3B8]">
                            Your application appearance.
                        </p>
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium">Appearance</p>
                        <p className="text-xs text-[#94A3B8]">
                            SpendWise currently uses dark mode.
                        </p>
                    </div>

                    <span className="rounded-full border border-[#30414C] px-3 py-1 text-xs text-[#45D6A5]">
                        Dark Mode
                    </span>
                </div>
            </section>
        </div>
    );
}
