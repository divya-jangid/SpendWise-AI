
"use client";

import {
    CalendarDays,
    CreditCard,
    Pencil,
    ReceiptText,
    Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

type Expense = {
    _id: string;
    title: string;
    amount: number;
    category: string;
    paymentMethod: string;
    date: string;
    notes?: string;
};

type ExpenseTableProps = {
    expenses: Expense[];
    loading: boolean;
    onEdit: (expense: Expense) => void;
    onDelete: (id: string) => void;
};

export default function ExpenseTable({
    expenses,
    loading,
    onEdit,
    onDelete,
}: ExpenseTableProps) {
    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const formatAmount = (amount: number) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        }).format(amount);
    };

    if (loading) {
        return (
            <div className="flex min-h-[250px] items-center justify-center rounded-2xl border border-[#EAE5F5] bg-white">
                <div className="text-center">
                    <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[#EAE5F5] border-t-[#7655D9]" />
                    <p className="text-sm text-[#817A91]">
                        Loading your expenses...
                    </p>
                </div>
            </div>
        );
    }

    if (expenses.length === 0) {
        return (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#DCD3F0] bg-white px-5 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0EBFF]">
                    <ReceiptText className="h-7 w-7 text-[#7655D9]" />
                </div>

                <h3 className="text-lg font-semibold text-[#241B3B]">
                    No expenses found
                </h3>

                <p className="mt-2 max-w-sm text-sm text-[#817A91]">
                    Your expenses will appear here once you start adding them.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-[#EAE5F5] bg-white">
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                    <thead className="bg-[#FAF8FF]">
                        <tr className="text-xs font-semibold uppercase tracking-wide text-[#817A91]">
                            <th className="px-6 py-4">Expense</th>
                            <th className="px-6 py-4">Category</th>
                            <th className="px-6 py-4">Payment</th>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4">Amount</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-[#F0ECF7]">
                        {expenses.map((expense) => (
                            <tr
                                key={expense._id}
                                className="transition-colors hover:bg-[#FCFBFF]"
                            >
                                <td className="px-6 py-4">
                                    <p className="font-medium text-[#241B3B]">
                                        {expense.title}
                                    </p>
                                    {expense.notes && (
                                        <p className="mt-1 max-w-[180px] truncate text-xs text-[#9991AA]">
                                            {expense.notes}
                                        </p>
                                    )}
                                </td>

                                <td className="px-6 py-4">
                                    <span className="rounded-full bg-[#F0EBFF] px-3 py-1.5 text-xs font-medium text-[#7655D9]">
                                        {expense.category}
                                    </span>
                                </td>

                                <td className="px-6 py-4 text-sm text-[#5F5870]">
                                    {expense.paymentMethod}
                                </td>

                                <td className="px-6 py-4 text-sm text-[#5F5870]">
                                    {formatDate(expense.date)}
                                </td>

                                <td className="px-6 py-4 font-semibold text-[#241B3B]">
                                    {formatAmount(expense.amount)}
                                </td>

                                <td className="px-6 py-4">
                                    <div className="flex justify-end gap-2">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => onEdit(expense)}
                                            aria-label="Edit expense"
                                            className="text-[#7655D9] hover:bg-[#F0EBFF]"
                                        >
                                            <Pencil className="h-4 w-4" />
                                        </Button>

                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => onDelete(expense._id)}
                                            aria-label="Delete expense"
                                            className="text-red-500 hover:bg-red-50"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-[#F0ECF7] md:hidden">
                {expenses.map((expense) => (
                    <div key={expense._id} className="space-y-3 p-4">
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <h3 className="truncate font-semibold text-[#241B3B]">
                                    {expense.title}
                                </h3>

                                <span className="mt-2 inline-block rounded-full bg-[#F0EBFF] px-3 py-1 text-xs font-medium text-[#7655D9]">
                                    {expense.category}
                                </span>
                            </div>

                            <p className="shrink-0 font-bold text-[#241B3B]">
                                {formatAmount(expense.amount)}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-4 text-xs text-[#817A91]">
                            <span className="flex items-center gap-1.5">
                                <CalendarDays className="h-3.5 w-3.5" />
                                {formatDate(expense.date)}
                            </span>

                            <span className="flex items-center gap-1.5">
                                <CreditCard className="h-3.5 w-3.5" />
                                {expense.paymentMethod}
                            </span>
                        </div>

                        {expense.notes && (
                            <p className="text-xs text-[#817A91]">
                                {expense.notes}
                            </p>
                        )}

                        <div className="flex justify-end gap-2 border-t border-[#F0ECF7] pt-2">
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => onEdit(expense)}
                                className="text-[#7655D9]"
                            >
                                <Pencil className="mr-2 h-4 w-4" />
                                Edit
                            </Button>

                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => onDelete(expense._id)}
                                className="text-red-500"
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
