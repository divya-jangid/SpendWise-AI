
"use client";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import {
    Wallet,
    Plus,
    Pencil,
    Trash2,
    Target,
    TrendingUp,
    CircleDollarSign,
    Loader2,
} from "lucide-react";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import api from "@/api/api";

const categories = [
    "Food",
    "Groceries",
    "Transport",
    "Shopping",
    "Bills",
    "Health",
    "Education",
    "Entertainment",
    "Rent",
    "Travel",
    "Other",
];

type Budget = {
    _id: string;
    category: string;
    amount: number;
    month: string;
    spentAmount: number;
    remainingAmount: number;
    percentage: number;
};

type BudgetFormData = {
    category: string;
    amount: string;
    month: string;
};

export default function BudgetsPage() {
    const [budgets, setBudgets] = useState<Budget[]>([]);
    const [monthlyBudget, setMonthlyBudget] = useState(0);
    const [monthlyTotalSpent, setMonthlyTotalSpent] = useState(0);
    const [currency, setCurrency] = useState("INR");
    const [month, setMonth] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [formOpen, setFormOpen] = useState(false);
    const [selectedBudget, setSelectedBudget] =
        useState<Budget | null>(null);

    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [deleteLoading, setDeleteLoading] = useState(false);

    const [formData, setFormData] = useState<BudgetFormData>({
        category: "",
        amount: "",
        month: "",
    });

    // Format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    // Fetch budgets
    const fetchBudgets = useCallback(async () => {
        try {
            setLoading(true);

            const response = await api.get("/budgets", {
                params: { month },
            });

            setBudgets(response.data.budgets || []);
            setMonthlyBudget(response.data.monthlyBudget || 0);
            setMonthlyTotalSpent(response.data.totalSpent || 0);
            setCurrency(response.data.currency || "INR");
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ||
                "Failed to fetch budgets"
            );
        } finally {
            setLoading(false);
        }
    }, [month]);

    // Set current month
    useEffect(() => {
        const currentMonth = new Date()
            .toLocaleDateString("en-CA", {
                timeZone: "Asia/Kolkata",
            })
            .slice(0, 7);

        setMonth(currentMonth);
    }, []);

    // Fetch data when month changes
    useEffect(() => {
        if (month) {
            fetchBudgets();
        }
    }, [month, fetchBudgets]);

    // Calculate totals
    const totalAllocated = budgets.reduce(
        (total, budget) => total + budget.amount,
        0
    );

    const categoryBudgetSpent = budgets.reduce(
        (total, budget) => total + budget.spentAmount,
        0
    );

    const totalRemaining = totalAllocated - categoryBudgetSpent;

    const overallPercentage =
        monthlyBudget > 0
            ? (monthlyTotalSpent / monthlyBudget) * 100
            : 0;

    // Overall progress color
    const overallProgressColor =
        overallPercentage > 90
            ? "bg-[#FB7185]"
            : overallPercentage >= 70
                ? "bg-[#E5BD78]"
                : "bg-[#45D6A5]";

    // Open add form
    const handleAdd = () => {
        setSelectedBudget(null);

        setFormData({
            category: "",
            amount: "",
            month,
        });

        setFormOpen(true);
    };

    // Open edit form
    const handleEdit = (budget: Budget) => {
        setSelectedBudget(budget);

        setFormData({
            category: budget.category,
            amount: String(budget.amount),
            month: budget.month,
        });

        setFormOpen(true);
    };

    // Add or update budget
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const amount = Number(formData.amount);

        if (!Number.isFinite(amount) || amount < 1) {
            toast.error("Please enter a valid budget amount");
            return;
        }

        try {
            setSaving(true);

            if (selectedBudget) {
                await api.put(
                    `/budgets/${selectedBudget._id}`,
                    { amount }
                );

                toast.success("Budget updated successfully");
            } else {
                await api.post("/budgets", {
                    category: formData.category,
                    amount,
                    month: formData.month,
                });

                toast.success("Budget added successfully");
            }

            setFormOpen(false);
            setSelectedBudget(null);

            await fetchBudgets();
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ||
                "Something went wrong"
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete budget
    const confirmDelete = async () => {
        if (!deleteId) return;

        try {
            setDeleteLoading(true);

            await api.delete(`/budgets/${deleteId}`);

            toast.success("Budget deleted successfully");
            setDeleteId(null);

            await fetchBudgets();
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ||
                "Failed to delete budget"
            );
        } finally {
            setDeleteLoading(false);
        }
    };

    return (
        <div className="space-y-7">

            {/* Page Heading */}
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[#45D6A5]" />

                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#45D6A5]">
                            Financial Management
                        </p>
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-3xl">
                        Budgets
                    </h1>

                    <p className="mt-2 text-sm text-[#94A3B8]">
                        Plan your monthly spending and manage category budgets.
                    </p>
                </div>

                <button
                    onClick={handleAdd}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#45D6A5] px-5 py-3 text-sm font-semibold text-[#101820] shadow-lg shadow-[#45D6A5]/10 transition hover:bg-[#5BE2B5] active:scale-[0.98]"
                >
                    <Plus className="h-4 w-4" />
                    Add Budget
                </button>
            </div>

            {/* Month Selector */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[#30414C] bg-[#202F3A] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="font-semibold text-[#F1F5F9]">
                        Budget Overview
                    </h2>

                    <p className="mt-1 text-xs text-[#94A3B8]">
                        View your budget for a selected month
                    </p>
                </div>

                <input
                    type="month"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="rounded-xl border border-[#30414C] bg-[#182630] px-4 py-2.5 text-sm text-[#F1F5F9] outline-none focus:border-[#45D6A5]"
                />
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                <SummaryCard
                    title="Monthly Budget"
                    amount={formatCurrency(monthlyBudget)}
                    subtitle="Your overall spending limit"
                    icon={<Wallet className="h-5 w-5" />}
                    iconColor="text-[#45D6A5]"
                    iconBg="bg-[#45D6A5]/10"
                />

                <SummaryCard
                    title="Allocated Budget"
                    amount={formatCurrency(totalAllocated)}
                    subtitle="Total category budgets"
                    icon={<Target className="h-5 w-5" />}
                    iconColor="text-[#82AFFF]"
                    iconBg="bg-[#82AFFF]/10"
                />

                <SummaryCard
                    title="Total Spent"
                    amount={formatCurrency(monthlyTotalSpent)}
                    subtitle="Total expenses for selected month"
                    icon={<TrendingUp className="h-5 w-5" />}
                    iconColor="text-[#E5BD78]"
                    iconBg="bg-[#E5BD78]/10"
                />

                <SummaryCard
                    title="Remaining Budget"
                    amount={formatCurrency(totalRemaining)}
                    subtitle="Remaining from allocated budgets"
                    icon={<CircleDollarSign className="h-5 w-5" />}
                    iconColor="text-[#82AFFF]"
                    iconBg="bg-[#82AFFF]/10"
                />

            </div>

            {/* Overall Progress */}
            <div className="rounded-2xl border border-[#30414C] bg-[#202F3A] p-5 sm:p-6">

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="font-semibold text-[#F1F5F9]">
                            Overall Budget Usage
                        </h2>

                        <p className="mt-1 text-xs text-[#94A3B8]">
                            Total expenses compared to your monthly limit
                        </p>
                    </div>

                    <span className="text-lg font-bold text-[#F1F5F9]">
                        {overallPercentage.toFixed(1)}%
                    </span>
                </div>

                <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#101820]">
                    <div
                        className={`h-full rounded-full transition-all duration-500 ${overallProgressColor}`}
                        style={{
                            width: `${Math.min(overallPercentage, 100)}%`,
                        }}
                    />
                </div>

                <div className="mt-3 flex justify-between gap-3 text-xs text-[#94A3B8]">
                    <span>
                        {formatCurrency(monthlyTotalSpent)} spent
                    </span>

                    <span>
                        {formatCurrency(monthlyBudget)} limit
                    </span>
                </div>
            </div>

            {/* Category Budgets */}
            <div className="overflow-hidden rounded-2xl border border-[#30414C] bg-[#202F3A] shadow-sm">

                <div className="flex flex-col gap-2 border-b border-[#30414C] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div>
                        <h2 className="text-base font-semibold text-[#F1F5F9]">
                            Category Budgets
                        </h2>

                        <p className="mt-1 text-xs text-[#94A3B8]">
                            Track spending against each category limit
                        </p>
                    </div>

                    <span className="text-xs text-[#94A3B8]">
                        {budgets.length} categories
                    </span>
                </div>

                <div className="p-4 sm:p-5">

                    {loading ? (
                        <div className="flex min-h-48 items-center justify-center">
                            <Loader2 className="h-7 w-7 animate-spin text-[#45D6A5]" />
                        </div>
                    ) : budgets.length === 0 ? (
                        <div className="flex min-h-64 flex-col items-center justify-center text-center">
                            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#45D6A5]/15 bg-[#45D6A5]/10">
                                <Wallet className="h-7 w-7 text-[#45D6A5]" />
                            </div>

                            <h3 className="text-lg font-semibold text-[#F1F5F9]">
                                No budgets yet
                            </h3>

                            <p className="mt-2 max-w-sm text-sm text-[#94A3B8]">
                                Start planning your expenses by creating your first category budget.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

                            {budgets.map((budget) => {
                                const percentage =
                                    budget.amount > 0
                                        ? (budget.spentAmount / budget.amount) * 100
                                        : 0;

                                const isOverBudget = percentage > 100;

                                const progressColor =
                                    percentage > 90
                                        ? "bg-[#FB7185]"
                                        : percentage >= 70
                                            ? "bg-[#E5BD78]"
                                            : "bg-[#45D6A5]";

                                return (
                                    <div
                                        key={budget._id}
                                        className="rounded-2xl border border-[#30414C] bg-[#182630] p-5 transition hover:border-[#45D6A5]/30"
                                    >
                                        <div className="flex items-start justify-between gap-3">

                                            <div>
                                                <h3 className="font-semibold text-[#F1F5F9]">
                                                    {budget.category}
                                                </h3>

                                                <p className="mt-1 text-xs text-[#94A3B8]">
                                                    Monthly category limit
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => handleEdit(budget)}
                                                    title="Edit budget"
                                                    className="rounded-lg border border-[#30414C] p-2 text-[#94A3B8] transition hover:border-[#45D6A5]/40 hover:text-[#45D6A5]"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </button>

                                                <button
                                                    onClick={() => setDeleteId(budget._id)}
                                                    title="Delete budget"
                                                    className="rounded-lg border border-[#30414C] p-2 text-[#94A3B8] transition hover:border-red-400/40 hover:text-[#FB7185]"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>

                                        </div>

                                        <div className="mt-6 flex items-end justify-between gap-3">
                                            <div>
                                                <p className="text-xs text-[#94A3B8]">
                                                    Spent
                                                </p>

                                                <p className="mt-1 text-xl font-bold text-[#F1F5F9]">
                                                    {formatCurrency(budget.spentAmount)}
                                                </p>
                                            </div>

                                            <div className="text-right">
                                                <p className="text-xs text-[#94A3B8]">
                                                    Budget limit
                                                </p>

                                                <p className="mt-1 text-sm font-semibold text-[#CBD5E1]">
                                                    {formatCurrency(budget.amount)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#101820]">
                                            <div
                                                className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
                                                style={{
                                                    width: `${Math.min(percentage, 100)}%`,
                                                }}
                                            />
                                        </div>

                                        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                                            <span className="text-[#94A3B8]">
                                                {percentage.toFixed(1)}% used
                                            </span>

                                            <span
                                                className={
                                                    isOverBudget
                                                        ? "font-semibold text-[#FB7185]"
                                                        : "font-semibold text-[#45D6A5]"
                                                }
                                            >
                                                {isOverBudget
                                                    ? `${formatCurrency(Math.abs(budget.remainingAmount))} over`
                                                    : `${formatCurrency(budget.remainingAmount)} left`}
                                            </span>
                                        </div>

                                    </div>
                                );
                            })}

                        </div>
                    )}

                </div>
            </div>

            {/* Add / Edit Dialog */}
            <Dialog
                open={formOpen}
                onOpenChange={(open) => {
                    if (!saving) {
                        setFormOpen(open);

                        if (!open) {
                            setSelectedBudget(null);
                        }
                    }
                }}
            >
                <DialogContent className="max-w-[425px] rounded-2xl border border-[#30414C] bg-[#202F3A] text-[#F1F5F9]">

                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold text-[#F1F5F9]">
                            {selectedBudget ? "Edit Budget" : "Add Budget"}
                        </DialogTitle>

                        <DialogDescription className="text-sm text-[#94A3B8]">
                            {selectedBudget
                                ? "Update your category budget limit."
                                : "Set a monthly spending limit for a category."}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[#CBD5E1]">
                                Category
                            </label>

                            <select
                                required
                                disabled={!!selectedBudget}
                                value={formData.category}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        category: e.target.value,
                                    }))
                                }
                                className="w-full rounded-xl border border-[#30414C] bg-[#182630] px-4 py-3 text-sm text-[#F1F5F9] outline-none focus:border-[#45D6A5] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <option value="">Select category</option>

                                {categories.map((category) => (
                                    <option
                                        key={category}
                                        value={category}
                                        disabled={budgets.some(
                                            (budget) =>
                                                budget.category === category &&
                                                budget._id !== selectedBudget?._id
                                        )}
                                    >
                                        {category}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[#CBD5E1]">
                                Budget Amount
                            </label>

                            <input
                                type="number"
                                min="1"
                                required
                                placeholder="Enter amount"
                                value={formData.amount}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        amount: e.target.value,
                                    }))
                                }
                                className="w-full rounded-xl border border-[#30414C] bg-[#182630] px-4 py-3 text-sm text-[#F1F5F9] outline-none placeholder:text-[#64748B] focus:border-[#45D6A5]"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[#CBD5E1]">
                                Month
                            </label>

                            <input
                                type="month"
                                required
                                disabled={!!selectedBudget}
                                value={formData.month}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        month: e.target.value,
                                    }))
                                }
                                className="w-full rounded-xl border border-[#30414C] bg-[#182630] px-4 py-3 text-sm text-[#F1F5F9] outline-none focus:border-[#45D6A5] disabled:cursor-not-allowed disabled:opacity-60"
                            />
                        </div>

                        <DialogFooter className="flex-row gap-2 sm:justify-end">
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => setFormOpen(false)}
                                className="flex-1 rounded-xl border border-[#40515C] bg-[#182630] px-4 py-2.5 text-sm font-medium text-[#CBD5E1] transition hover:bg-[#263A43] sm:flex-none"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saving}
                                className="flex-1 rounded-xl bg-[#45D6A5] px-5 py-2.5 text-sm font-semibold text-[#101820] transition hover:bg-[#5BE2B5] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                            >
                                {saving
                                    ? "Saving..."
                                    : selectedBudget
                                        ? "Update Budget"
                                        : "Save Budget"}
                            </button>
                        </DialogFooter>

                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <AlertDialog
                open={!!deleteId}
                onOpenChange={(open) => {
                    if (!open && !deleteLoading) {
                        setDeleteId(null);
                    }
                }}
            >
                <AlertDialogContent className="max-w-[425px] rounded-2xl border border-[#30414C] bg-[#202F3A] text-[#F1F5F9]">

                    <AlertDialogHeader className="items-center text-center">
                        <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full border border-red-400/20 bg-red-400/10">
                            <Trash2 className="h-7 w-7 text-[#FB7185]" />
                        </div>

                        <AlertDialogTitle className="text-xl font-bold text-[#F1F5F9]">
                            Delete Budget?
                        </AlertDialogTitle>

                        <AlertDialogDescription className="text-sm leading-6 text-[#94A3B8]">
                            Are you sure you want to delete this category budget?
                            This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter className="mt-3 flex-row gap-2 sm:justify-center">
                        <AlertDialogCancel
                            disabled={deleteLoading}
                            className="mt-0 flex-1 rounded-xl border-[#40515C] bg-[#182630] text-[#CBD5E1] hover:bg-[#263A43] hover:text-white"
                        >
                            Cancel
                        </AlertDialogCancel>

                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault();
                                confirmDelete();
                            }}
                            disabled={deleteLoading}
                            className="flex-1 rounded-xl bg-[#E45B70] text-white hover:bg-[#D94B62]"
                        >
                            {deleteLoading ? "Deleting..." : "Yes, Delete"}
                        </AlertDialogAction>
                    </AlertDialogFooter>

                </AlertDialogContent>
            </AlertDialog>

        </div>
    );
}

function SummaryCard({
    title,
    amount,
    subtitle,
    icon,
    iconColor,
    iconBg,
}: {
    title: string;
    amount: string;
    subtitle: string;
    icon: React.ReactNode;
    iconColor: string;
    iconBg: string;
}) {
    return (
        <div className="rounded-2xl border border-[#30414C] bg-[#202F3A] p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-[#94A3B8]">
                    {title}
                </p>

                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}>
                    {icon}
                </div>
            </div>

            <h3 className="mt-4 text-2xl font-bold tracking-tight text-[#F1F5F9]">
                {amount}
            </h3>

            <p className="mt-1 text-xs text-[#64748B]">
                {subtitle}
            </p>
        </div>
    );
}
