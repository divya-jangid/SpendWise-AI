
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

import { Trash2 } from "lucide-react";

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
        <div className="space-y-6">

            {/* Page Heading */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Expenses
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Manage and track all your expenses in one place.
                    </p>
                </div>

                <button
                    onClick={handleAdd}
                    className="rounded-xl bg-[#7655D9] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#6544C7]"
                >
                    + Add Expense
                </button>
            </div>

            {/* Total Expenses */}
            <div className="rounded-2xl border border-[#EAE5F5] bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">
                    Total Transactions
                </p>
                <h2 className="mt-2 text-2xl font-bold text-gray-900">
                    {totalExpenses}
                </h2>
            </div>

            {/* Filters */}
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

            {/* Expenses Table */}
            <ExpenseTable
                expenses={expenses}
                loading={loading}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />

            {/* Pagination */}
            {!loading && totalExpenses > 0 && (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-gray-500">
                        Showing page {page} of {totalPages}
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            disabled={page <= 1}
                            onClick={() => setPage((prev) => prev - 1)}
                            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <button
                            disabled={page >= totalPages}
                            onClick={() => setPage((prev) => prev + 1)}
                            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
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


            <AlertDialog
                open={!!deleteId}
                onOpenChange={(open) => {
                    if (!open && !deleteLoading) {
                        setDeleteId(null);
                    }
                }}
            >
                <AlertDialogContent className="rounded-2xl sm:max-w-[425px]">

                    <AlertDialogHeader className="items-center text-center">

                        <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
                            <Trash2 className="h-7 w-7 text-red-500" />
                        </div>

                        <AlertDialogTitle className="text-xl font-bold text-gray-900">
                            Delete Expense?
                        </AlertDialogTitle>

                        <AlertDialogDescription className="text-sm leading-6 text-gray-500">
                            Are you sure you want to delete this expense?
                            This action cannot be undone.
                        </AlertDialogDescription>

                    </AlertDialogHeader>

                    <AlertDialogFooter className="mt-3 flex-row gap-2 sm:justify-center">

                        <AlertDialogCancel
                            disabled={deleteLoading}
                            className="mt-0 flex-1 rounded-xl border-gray-200"
                        >
                            Cancel
                        </AlertDialogCancel>

                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault();
                                confirmDelete();
                            }}
                            disabled={deleteLoading}
                            className="flex-1 rounded-xl bg-red-500 text-white hover:bg-red-600"
                        >
                            {deleteLoading ? "Deleting..." : "Yes, Delete"}
                        </AlertDialogAction>

                    </AlertDialogFooter>

                </AlertDialogContent>
            </AlertDialog>

        </div>
    );
}
