
"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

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

type ExpenseFiltersProps = {
    search: string;
    category: string;
    paymentMethod: string;
    onSearchChange: (value: string) => void;
    onCategoryChange: (value: string) => void;
    onPaymentMethodChange: (value: string) => void;
    onReset: () => void;
};

export default function ExpenseFilters({
    search,
    category,
    paymentMethod,
    onSearchChange,
    onCategoryChange,
    onPaymentMethodChange,
    onReset,
}: ExpenseFiltersProps) {
    const hasFilters = Boolean(search || category || paymentMethod);

    return (
        <div className="rounded-2xl border border-[#EAE5F5] bg-white p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#7655D9]" />
                <h3 className="font-semibold text-[#241B3B]">
                    Filter Expenses
                </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9991AA]" />
                    <Input
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search expenses..."
                        className="h-11 border-[#EAE5F5] pl-10 focus-visible:ring-[#7655D9]"
                    />
                </div>

                <Select
                    value={category || "all"}
                    onValueChange={(value) =>
                        onCategoryChange(value === "all" ? "" : value)
                    }
                >
                    <SelectTrigger className="h-11 border-[#EAE5F5]">
                        <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map((item) => (
                            <SelectItem key={item} value={item}>
                                {item}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select
                    value={paymentMethod || "all"}
                    onValueChange={(value) =>
                        onPaymentMethodChange(value === "all" ? "" : value)
                    }
                >
                    <SelectTrigger className="h-11 border-[#EAE5F5]">
                        <SelectValue placeholder="All Payment Methods" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Payment Methods</SelectItem>
                        {paymentMethods.map((item) => (
                            <SelectItem key={item} value={item}>
                                {item}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {hasFilters && (
                <div className="mt-4 flex justify-end">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={onReset}
                        className="h-9 text-[#7655D9] hover:bg-[#F0EBFF]"
                    >
                        <X className="mr-2 h-4 w-4" />
                        Clear Filters
                    </Button>
                </div>
            )}
        </div>
    );
}
