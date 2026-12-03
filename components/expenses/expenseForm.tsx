
"use client";

import { useEffect, useState, type FormEvent } from "react"; import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Loader2, ReceiptIndianRupee } from "lucide-react";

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

const paymentMethods = [
    "Cash",
    "UPI",
    "Card",
    "Net Banking",
    "Other",
];

const initialForm = {
    title: "",
    amount: "",
    category: "",
    paymentMethod: "UPI",
    date: new Date().toISOString().split("T")[0],
    notes: "",
};


type ExpenseData = {
    _id?: string;
    title?: string;
    amount?: number | string;
    category?: string;
    paymentMethod?: string;
    date?: string | Date;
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


export default function ExpenseForm({
    open,
    onOpenChange,
    onSubmit,
    expense = null,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (data: ExpenseFormData) => Promise<void> | void;
    expense?: ExpenseData | null;
}) {
    const [formData, setFormData] = useState(initialForm);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const isEditMode = Boolean(expense);

    useEffect(() => {
        if (open) {
            if (expense) {
                setFormData({
                    title: expense.title || "",
                    amount: String(expense.amount ?? ""),
                    category: expense.category || "",
                    paymentMethod: expense.paymentMethod || "UPI",
                    date: expense.date
                        ? new Date(expense.date).toISOString().split("T")[0]
                        : new Date().toISOString().split("T")[0],
                    notes: expense.notes || "",
                });
            } else {
                setFormData(initialForm);
            }

            setError("");
        }
    }, [open, expense]);


    const handleChange = (
        field: keyof typeof initialForm,
        value: string
    ) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };


    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        if (!formData.title.trim()) {
            setError("Please enter expense title.");
            return;
        }

        const amount = Number(formData.amount);

        if (!Number.isFinite(amount) || amount < 1) {
            setError("Amount must be at least ₹1.");
            return;
        }

        if (!formData.category) {
            setError("Please select a category.");
            return;
        }

        if (!formData.date || Number.isNaN(new Date(formData.date).getTime())) {
            setError("Please select a valid date.");
            return;
        }

        try {
            setLoading(true);

            await onSubmit({
                ...formData,
                title: formData.title.trim(),
                amount,
            });

            onOpenChange(false);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-[calc(100%-24px)] sm:max-w-[520px] max-h-[90vh] overflow-y-auto rounded-2xl border-[#EAE5F5] p-5 sm:p-7">
                <DialogHeader>
                    <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0EBFF]">
                        <ReceiptIndianRupee className="h-6 w-6 text-[#7655D9]" />
                    </div>

                    <DialogTitle className="text-xl font-bold text-[#241B3B]">
                        {isEditMode ? "Edit Expense" : "Add New Expense"}
                    </DialogTitle>

                    <DialogDescription className="text-sm text-[#817A91]">
                        {isEditMode
                            ? "Update your expense details below."
                            : "Enter your expense details to track your spending."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="mt-3 space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="expense-title">Expense Title</Label>
                        <Input
                            id="expense-title"
                            placeholder="e.g. Grocery shopping"
                            value={formData.title}
                            onChange={(e) => handleChange("title", e.target.value)}
                            maxLength={100}
                            className="h-11"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="expense-amount">Amount (₹)</Label>
                            <Input
                                id="expense-amount"
                                type="number"
                                min="1"
                                step="0.01"
                                placeholder="Enter amount"
                                value={formData.amount}
                                onChange={(e) => handleChange("amount", e.target.value)}
                                className="h-11"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Category</Label>
                            <Select
                                value={formData.category}
                                onValueChange={(value) => handleChange("category", value)}
                            >
                                <SelectTrigger className="h-11">
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((category) => (
                                        <SelectItem key={category} value={category}>
                                            {category}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label>Payment Method</Label>
                            <Select
                                value={formData.paymentMethod}
                                onValueChange={(value) =>
                                    handleChange("paymentMethod", value)
                                }
                            >
                                <SelectTrigger className="h-11">
                                    <SelectValue placeholder="Select payment method" />
                                </SelectTrigger>
                                <SelectContent>
                                    {paymentMethods.map((method) => (
                                        <SelectItem key={method} value={method}>
                                            {method}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="expense-date">Expense Date</Label>
                            <Input
                                id="expense-date"
                                type="date"
                                value={formData.date}
                                onChange={(e) => handleChange("date", e.target.value)}
                                className="h-11"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="expense-notes">Notes (Optional)</Label>
                        <Textarea
                            id="expense-notes"
                            placeholder="Add some details about this expense..."
                            value={formData.notes}
                            onChange={(e) => handleChange("notes", e.target.value)}
                            maxLength={500}
                            rows={3}
                            className="resize-none"
                        />
                    </div>

                    {error && (
                        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={loading}
                            onClick={() => onOpenChange(false)}
                            className="h-11"
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="h-11 bg-[#7655D9] text-white hover:bg-[#6544C5]"
                        >
                            {loading && (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}
                            {isEditMode ? "Update Expense" : "Save Expense"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
