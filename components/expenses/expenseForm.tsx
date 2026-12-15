
"use client";

import { useEffect, useRef, useState, type FormEvent, type ChangeEvent } from "react";
import {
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
import {
    Loader2,
    ReceiptIndianRupee,
    ScanLine,
    Upload,
    Sparkles,
} from "lucide-react";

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
    isAiScanned?: boolean;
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

type ScanResponse = {
    success: boolean;
    message?: string;
    expense?: {
        title: string;
        amount: number;
        category: string;
        date: string | null;
    };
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
    const [scanning, setScanning] = useState(false);
    const [error, setError] = useState("");
    const [isAiScanned, setIsAiScanned] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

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
            setIsAiScanned(expense?.isAiScanned === true);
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

    // Upload receipt and extract expense details using Gemini AI
    const handleReceiptScan = async (
        e: ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];

        if (!file) return;

        setError("");
        setIsAiScanned(false);

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Only JPG, PNG and WEBP images are allowed.");
            e.target.value = "";
            return;
        }

        if (file.size === 0 || file.size > 5 * 1024 * 1024) {
            setError("Receipt image must be between 1 byte and 5 MB.");
            e.target.value = "";
            return;
        }

        try {
            setScanning(true);

            const uploadData = new FormData();
            uploadData.append("receipt", file);

            const response = await fetch("/api/ai-scan", {
                method: "POST",
                body: uploadData,
            });

            const result: ScanResponse = await response.json();

            if (!response.ok || !result.success || !result.expense) {
                throw new Error(
                    result.message || "Unable to scan receipt."
                );
            }

            const scannedExpense = result.expense;

            setFormData((prev) => ({
                ...prev,
                title: scannedExpense.title,
                amount: String(scannedExpense.amount),
                category: scannedExpense.category,
                date: scannedExpense.date || "",
            }));

            setIsAiScanned(true);

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Receipt scanning failed. Please enter details manually."
            );
        } finally {
            setScanning(false);

            // Allows selecting the same image again
            e.target.value = "";
        }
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

        if (
            !formData.date ||
            Number.isNaN(new Date(formData.date).getTime())
        ) {
            setError("Please select a valid date.");
            return;
        }

        try {
            setLoading(true);

            await onSubmit({
                ...formData,
                title: formData.title.trim(),
                amount,
                isAiScanned,
            });

            onOpenChange(false);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] w-[calc(100%-24px)] overflow-y-auto rounded-2xl border border-[#30414C] bg-[#202F3A] p-5 text-[#F1F5F9] shadow-2xl shadow-black/30 sm:max-w-[520px] sm:p-7">
                <DialogHeader>
                    <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl border border-[#45D6A5]/15 bg-[#45D6A5]/10">
                        <ReceiptIndianRupee className="h-6 w-6 text-[#45D6A5]" />
                    </div>

                    <DialogTitle className="text-xl font-bold text-[#F1F5F9]">
                        {isEditMode ? "Edit Expense" : "Add New Expense"}
                    </DialogTitle>

                    <DialogDescription className="text-sm text-[#94A3B8]">
                        {isEditMode
                            ? "Update your expense details below."
                            : "Enter your expense details or scan a receipt using AI."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="mt-3 space-y-4">

                    {/* AI Receipt Scanner - Only in Add Expense mode */}
                    {!isEditMode && (
                        <div className="space-y-3 rounded-xl border border-[#45D6A5]/20 bg-[#182630] p-4">
                            <div className="flex items-center gap-2">
                                <Sparkles className="h-5 w-5 text-[#45D6A5]" />
                                <h3 className="font-semibold text-[#F1F5F9]">
                                    AI Receipt Scanner
                                </h3>
                            </div>

                            <p className="text-xs text-[#94A3B8]">
                                Upload your receipt and let Gemini AI
                                automatically extract expense details.
                            </p>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleReceiptScan}
                                className="hidden"
                            />

                            <Button
                                type="button"
                                variant="outline"
                                disabled={scanning || loading}
                                onClick={() => fileInputRef.current?.click()}
                                className="h-11 w-full rounded-xl border-[#45D6A5]/40 bg-[#45D6A5]/10 font-semibold text-[#45D6A5] hover:bg-[#45D6A5]/20 hover:text-[#45D6A5]"
                            >
                                {scanning ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Scanning Receipt...
                                    </>
                                ) : (
                                    <>
                                        <ScanLine className="mr-2 h-4 w-4" />
                                        <Upload className="mr-2 h-4 w-4" />
                                        Scan Receipt with AI
                                    </>
                                )}
                            </Button>

                            {isAiScanned && (
                                <div className="flex items-center gap-2 rounded-lg border border-[#45D6A5]/20 bg-[#45D6A5]/10 px-3 py-2 text-xs text-[#45D6A5]">
                                    <Sparkles className="h-4 w-4" />
                                    Receipt scanned! Please verify the details below.
                                </div>
                            )}
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label
                            htmlFor="expense-title"
                            className="text-sm font-medium text-[#CBD5E1]"
                        >
                            Expense Title
                        </Label>

                        <Input
                            id="expense-title"
                            placeholder="e.g. Grocery shopping"
                            value={formData.title}
                            onChange={(e) => handleChange("title", e.target.value)}
                            maxLength={100}
                            className="h-11 rounded-xl border-[#30414C] bg-[#182630] text-[#F1F5F9] shadow-none placeholder:text-[#82919D] focus-visible:border-[#45D6A5] focus-visible:ring-2 focus-visible:ring-[#45D6A5]/15"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label
                                htmlFor="expense-amount"
                                className="text-sm font-medium text-[#CBD5E1]"
                            >
                                Amount (₹)
                            </Label>

                            <Input
                                id="expense-amount"
                                type="number"
                                min="1"
                                step="0.01"
                                placeholder="Enter amount"
                                value={formData.amount}
                                onChange={(e) => handleChange("amount", e.target.value)}
                                className="h-11 rounded-xl border-[#30414C] bg-[#182630] text-[#F1F5F9] shadow-none placeholder:text-[#82919D] focus-visible:border-[#45D6A5] focus-visible:ring-2 focus-visible:ring-[#45D6A5]/15"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="text-sm font-medium text-[#CBD5E1]">
                                Category
                            </Label>

                            <Select
                                value={formData.category}
                                onValueChange={(value) => handleChange("category", value)}
                            >
                                <SelectTrigger className="h-11 rounded-xl border-[#30414C] bg-[#182630] text-[#F1F5F9] shadow-none focus:ring-2 focus:ring-[#45D6A5]/15 data-[state=open]:border-[#45D6A5]">
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>

                                <SelectContent className="border-[#30414C] bg-[#202F3A] text-[#F1F5F9]">
                                    {categories.map((category) => (
                                        <SelectItem
                                            key={category}
                                            value={category}
                                            className="focus:bg-[#30414C] focus:text-[#45D6A5]"
                                        >
                                            {category}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label className="text-sm font-medium text-[#CBD5E1]">
                                Payment Method
                            </Label>

                            <Select
                                value={formData.paymentMethod}
                                onValueChange={(value) =>
                                    handleChange("paymentMethod", value)
                                }
                            >
                                <SelectTrigger className="h-11 rounded-xl border-[#30414C] bg-[#182630] text-[#F1F5F9] shadow-none focus:ring-2 focus:ring-[#45D6A5]/15 data-[state=open]:border-[#45D6A5]">
                                    <SelectValue placeholder="Select payment method" />
                                </SelectTrigger>

                                <SelectContent className="border-[#30414C] bg-[#202F3A] text-[#F1F5F9]">
                                    {paymentMethods.map((method) => (
                                        <SelectItem
                                            key={method}
                                            value={method}
                                            className="focus:bg-[#30414C] focus:text-[#45D6A5]"
                                        >
                                            {method}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label
                                htmlFor="expense-date"
                                className="text-sm font-medium text-[#CBD5E1]"
                            >
                                Expense Date
                            </Label>

                            <Input
                                id="expense-date"
                                type="date"
                                value={formData.date}
                                onChange={(e) => handleChange("date", e.target.value)}
                                className="h-11 rounded-xl border-[#30414C] bg-[#182630] text-[#F1F5F9] shadow-none focus-visible:border-[#45D6A5] focus-visible:ring-2 focus-visible:ring-[#45D6A5]/15"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label
                            htmlFor="expense-notes"
                            className="text-sm font-medium text-[#CBD5E1]"
                        >
                            Notes (Optional)
                        </Label>

                        <Textarea
                            id="expense-notes"
                            placeholder="Add some details about this expense..."
                            value={formData.notes}
                            onChange={(e) => handleChange("notes", e.target.value)}
                            maxLength={500}
                            rows={3}
                            className="resize-none rounded-xl border-[#30414C] bg-[#182630] text-[#F1F5F9] shadow-none placeholder:text-[#82919D] focus-visible:border-[#45D6A5] focus-visible:ring-2 focus-visible:ring-[#45D6A5]/15"
                        />
                    </div>

                    {error && (
                        <p className="rounded-xl border border-[#F18D83]/20 bg-[#F18D83]/10 px-3 py-2 text-sm text-[#F18D83]">
                            {error}
                        </p>
                    )}

                    <div className="flex flex-col-reverse gap-3 border-t border-[#30414C] pt-4 sm:flex-row sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={loading || scanning}
                            onClick={() => onOpenChange(false)}
                            className="h-11 rounded-xl border-[#405360] bg-transparent text-[#CBD5E1] hover:bg-[#30414C] hover:text-[#F1F5F9]"
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={loading || scanning}
                            className="h-11 rounded-xl bg-[#45D6A5] font-semibold text-[#101820] shadow-sm shadow-[#45D6A5]/10 transition hover:bg-[#36C394]"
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
