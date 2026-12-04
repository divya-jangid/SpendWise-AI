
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
            <div className="flex min-h-[250px] items-center justify-center rounded-2xl border border-[#30414C] bg-[#202F3A]">
                <div className="text-center">
                    <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[#30414C] border-t-[#45D6A5]" />
                    <p className="text-sm text-[#94A3B8]">
                        Loading your expenses...
                    </p>
                </div>
            </div>
        );
    }

    if (expenses.length === 0) {
        return (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#405360] bg-[#202F3A] px-5 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#45D6A5]/15 bg-[#45D6A5]/10">
                    <ReceiptText className="h-7 w-7 text-[#45D6A5]" />
                </div>

                <h3 className="text-lg font-semibold text-[#F1F5F9]">
                    No expenses found
                </h3>

                <p className="mt-2 max-w-sm text-sm text-[#94A3B8]">
                    Your expenses will appear here once you start adding them.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-[#30414C] bg-[#202F3A] shadow-sm">
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                    <thead className="bg-[#182630]">
                        <tr className="text-xs font-semibold uppercase tracking-wide text-[#82919D]">
                            <th className="px-6 py-4">Expense</th>
                            <th className="px-6 py-4">Category</th>
                            <th className="px-6 py-4">Payment</th>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4">Amount</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-[#30414C]">
                        {expenses.map((expense) => (
                            <tr
                                key={expense._id}
                                className="transition-colors hover:bg-[#263944]"
                            >
                                <td className="px-6 py-4">
                                    <p className="font-medium text-[#F1F5F9]">
                                        {expense.title}
                                    </p>

                                    {expense.notes && (
                                        <p className="mt-1 max-w-[180px] truncate text-xs text-[#82919D]">
                                            {expense.notes}
                                        </p>
                                    )}
                                </td>

                                <td className="px-6 py-4">
                                    <span className="rounded-full border border-[#45D6A5]/15 bg-[#45D6A5]/10 px-3 py-1.5 text-xs font-medium text-[#45D6A5]">
                                        {expense.category}
                                    </span>
                                </td>

                                <td className="px-6 py-4 text-sm text-[#94A3B8]">
                                    {expense.paymentMethod}
                                </td>

                                <td className="px-6 py-4 text-sm text-[#94A3B8]">
                                    {formatDate(expense.date)}
                                </td>

                                <td className="px-6 py-4 font-semibold text-[#F1F5F9]">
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
                                            className="rounded-lg text-[#82AFFF] hover:bg-[#82AFFF]/10 hover:text-[#A6C5FF]"
                                        >
                                            <Pencil className="h-4 w-4" />
                                        </Button>

                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => onDelete(expense._id)}
                                            aria-label="Delete expense"
                                            className="rounded-lg text-[#F18D83] hover:bg-[#F18D83]/10 hover:text-[#FFAAA1]"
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
            <div className="divide-y divide-[#30414C] md:hidden">
                {expenses.map((expense) => (
                    <div key={expense._id} className="space-y-3 p-4">
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <h3 className="truncate font-semibold text-[#F1F5F9]">
                                    {expense.title}
                                </h3>

                                <span className="mt-2 inline-block rounded-full border border-[#45D6A5]/15 bg-[#45D6A5]/10 px-3 py-1 text-xs font-medium text-[#45D6A5]">
                                    {expense.category}
                                </span>
                            </div>

                            <p className="shrink-0 font-bold text-[#F1F5F9]">
                                {formatAmount(expense.amount)}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-4 text-xs text-[#94A3B8]">
                            <span className="flex items-center gap-1.5">
                                <CalendarDays className="h-3.5 w-3.5 text-[#82AFFF]" />
                                {formatDate(expense.date)}
                            </span>

                            <span className="flex items-center gap-1.5">
                                <CreditCard className="h-3.5 w-3.5 text-[#82AFFF]" />
                                {expense.paymentMethod}
                            </span>
                        </div>

                        {expense.notes && (
                            <p className="text-xs text-[#94A3B8]">
                                {expense.notes}
                            </p>
                        )}

                        <div className="flex justify-end gap-2 border-t border-[#30414C] pt-2">
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => onEdit(expense)}
                                className="text-[#82AFFF] hover:bg-[#82AFFF]/10 hover:text-[#A6C5FF]"
                            >
                                <Pencil className="mr-2 h-4 w-4" />
                                Edit
                            </Button>

                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => onDelete(expense._id)}
                                className="text-[#F18D83] hover:bg-[#F18D83]/10 hover:text-[#FFAAA1]"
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
