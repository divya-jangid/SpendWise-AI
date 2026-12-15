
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

import { Trash2, Plus, Receipt, ChevronLeft, ChevronRight } from "lucide-react";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import api from "@/api/api";
import ExpenseForm from "@/components/expenses/expenseForm";
import ExpenseFilters from "@/components/expenses/expenseFilters";
import ExpenseTable from "@/components/expenses/expenseTable";

type Expense = {
    _id: string;
    title: string;
    amount: number;
    category: string;
    paymentMethod: string;
    date: string;
    notes?: string;
};

type ExpenseFormData = {
    title: string;
    amount: number;
    category: string;
    paymentMethod: string;
    date: string;
    notes: string;
    isAiScanned?: boolean;
};

export default function ExpensesPage() {

    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [deleteLoading, setDeleteLoading] = useState(false);

    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalExpenses, setTotalExpenses] = useState(0);

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("");

    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [formOpen, setFormOpen] = useState(false);
    const [selectedExpense, setSelectedExpense] =
        useState<Expense | null>(null);

    // Search debounce
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
        }, 500);

        return () => clearTimeout(timer);
    }, [search]);

    // Fetch expenses
    const fetchExpenses = useCallback(async () => {
        try {
            setLoading(true);

            const response = await api.get("/expenses", {
                params: {
                    page,
                    limit: 10,
                    search: debouncedSearch,
                    category,
                    paymentMethod,
                },
            });

            setExpenses(response.data.expenses || []);
            setTotalPages(response.data.pagination.totalPages || 1);
            setTotalExpenses(
                response.data.pagination.totalExpenses || 0
            );
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ||
                "Failed to fetch expenses"
            );
        } finally {
            setLoading(false);
        }
    }, [page, debouncedSearch, category, paymentMethod]);

    useEffect(() => {
        fetchExpenses();
    }, [fetchExpenses]);

    // Add or update expense
    const handleSubmit = async (data: ExpenseFormData) => {
        try {
            if (selectedExpense) {
                await api.put(`/expenses/${selectedExpense._id}`, data);
                toast.success("Expense updated successfully");
            } else {
                await api.post("/expenses", data);
                toast.success("Expense added successfully");
            }

            setFormOpen(false);
            setSelectedExpense(null);
            await fetchExpenses();
        } catch (error: any) {
            const message =
                error.response?.data?.message ||
                "Something went wrong";

            toast.error(message);
            throw new Error(message);
        }
    };

    // Open form for adding
    const handleAdd = () => {
        setSelectedExpense(null);
        setFormOpen(true);
    };

    // Fetch single expense before editing
    const handleEdit = async (expense: Expense) => {
        try {
            const response = await api.get(
                `/expenses/${expense._id}`
            );

            setSelectedExpense(response.data.expense);
            setFormOpen(true);
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ||
                "Failed to fetch expense"
            );
        }
    };

    // Open delete confirmation popup
    const handleDelete = (id: string) => {
        setDeleteId(id);
    };

    // Confirm and delete expense
    const confirmDelete = async () => {
        if (!deleteId) return;

        try {
            setDeleteLoading(true);

            await api.delete(`/expenses/${deleteId}`);

            toast.success("Expense deleted successfully");
            setDeleteId(null);

            if (expenses.length === 1 && page > 1) {
                setPage((prev) => prev - 1);
            } else {
                await fetchExpenses();
            }
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ||
                "Failed to delete expense"
            );
        } finally {
            setDeleteLoading(false);
        }
    };

    // Reset filters
    const handleReset = () => {
        setSearch("");
        setCategory("");
        setPaymentMethod("");
        setPage(1);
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
                        Expenses
                    </h1>

                    <p className="mt-2 text-sm text-[#94A3B8]">
                        Manage and track all your expenses in one place.
                    </p>
                </div>

                <button
                    onClick={handleAdd}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#45D6A5] px-5 py-3 text-sm font-semibold text-[#101820] shadow-lg shadow-[#45D6A5]/10 transition-all duration-200 hover:bg-[#5BE2B5] hover:shadow-[#45D6A5]/20 active:scale-[0.98]"
                >
                    <Plus className="h-4 w-4" />
                    Add Expense
                </button>
            </div>

            {/* Total Expenses */}
            <div className="relative overflow-hidden rounded-2xl border border-[#30414C] bg-[#202F3A] p-5 shadow-sm sm:p-6">
                <div className="absolute -right-8 -top-12 h-36 w-36 rounded-full bg-[#45D6A5]/[0.06] blur-2xl" />

                <div className="relative flex items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-[#94A3B8]">
                                Total Transactions
                            </p>
                        </div>

                        <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F1F5F9]">
                            {totalExpenses}
                        </h2>

                        <p className="mt-1 text-xs text-[#64748B]">
                            All recorded expenses
                        </p>
                    </div>

                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#45D6A5]/15 bg-[#45D6A5]/10">
                        <Receipt className="h-6 w-6 text-[#45D6A5]" />
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="rounded-2xl border border-[#30414C] bg-[#202F3A] p-4 shadow-sm sm:p-5">
                <ExpenseFilters
                    search={search}
                    category={category}
                    paymentMethod={paymentMethod}
                    onSearchChange={(value) => {
                        setSearch(value);
                        setPage(1);
                    }}
                    onCategoryChange={(value) => {
                        setCategory(value);
                        setPage(1);
                    }}
                    onPaymentMethodChange={(value) => {
                        setPaymentMethod(value);
                        setPage(1);
                    }}
                    onReset={handleReset}
                />
            </div>

            {/* Expenses Table */}
            <div className="overflow-hidden rounded-2xl border border-[#30414C] bg-[#202F3A] shadow-sm">
                <div className="border-b border-[#30414C] px-5 py-4 sm:px-6">
                    <h2 className="text-base font-semibold text-[#F1F5F9]">
                        All Transactions
                    </h2>
                    <p className="mt-1 text-xs text-[#94A3B8]">
                        Your recent expense records
                    </p>
                </div>

                <div className="p-3 sm:p-5">
                    <ExpenseTable
                        expenses={expenses}
                        loading={loading}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                </div>
            </div>

            {/* Pagination */}
            {!loading && totalExpenses > 0 && (
                <div className="flex flex-col gap-4 rounded-2xl border border-[#30414C] bg-[#202F3A] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <p className="text-sm text-[#94A3B8]">
                        Showing page{" "}
                        <span className="font-semibold text-[#F1F5F9]">
                            {page}
                        </span>{" "}
                        of{" "}
                        <span className="font-semibold text-[#F1F5F9]">
                            {totalPages}
                        </span>
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            disabled={page <= 1}
                            onClick={() => setPage((prev) => prev - 1)}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#30414C] bg-[#182630] px-4 py-2.5 text-sm font-medium text-[#CBD5E1] transition hover:border-[#45D6A5]/40 hover:bg-[#263A43] hover:text-[#45D6A5] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
                        >
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                        </button>

                        <button
                            disabled={page >= totalPages}
                            onClick={() => setPage((prev) => prev + 1)}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#30414C] bg-[#182630] px-4 py-2.5 text-sm font-medium text-[#CBD5E1] transition hover:border-[#45D6A5]/40 hover:bg-[#263A43] hover:text-[#45D6A5] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
                        >
                            Next
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* Add / Edit Form */}
            <ExpenseForm
                open={formOpen}
                onOpenChange={(open) => {
                    setFormOpen(open);

                    if (!open) {
                        setSelectedExpense(null);
                    }
                }}
                expense={selectedExpense}
                onSubmit={handleSubmit}
            />

            {/* Delete Confirmation */}
            <AlertDialog
                open={!!deleteId}
                onOpenChange={(open) => {
                    if (!open && !deleteLoading) {
                        setDeleteId(null);
                    }
                }}
            >
                <AlertDialogContent className="max-w-[425px] rounded-2xl border border-[#30414C] bg-[#202F3A] text-[#F1F5F9] shadow-2xl shadow-black/30">

                    <AlertDialogHeader className="items-center text-center">

                        <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full border border-red-400/20 bg-red-400/10">
                            <Trash2 className="h-7 w-7 text-[#FB7185]" />
                        </div>

                        <AlertDialogTitle className="text-xl font-bold text-[#F1F5F9]">
                            Delete Expense?
                        </AlertDialogTitle>

                        <AlertDialogDescription className="text-sm leading-6 text-[#94A3B8]">
                            Are you sure you want to delete this expense?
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
