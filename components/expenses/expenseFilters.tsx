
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
        <div className="rounded-2xl border border-[#30414C] bg-[#202F3A] p-4 shadow-sm sm:p-5">
            <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl border border-[#45D6A5]/15 bg-[#45D6A5]/10 p-2.5">
                        <SlidersHorizontal className="h-4 w-4 text-[#45D6A5]" />
                    </div>

                    <div>
                        <h3 className="font-semibold text-[#F1F5F9]">
                            Filter Expenses
                        </h3>
                        <p className="mt-0.5 text-xs text-[#82919D]">
                            Find transactions quickly
                        </p>
                    </div>
                </div>

                {hasFilters && (
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={onReset}
                        className="h-9 rounded-lg px-3 text-xs font-semibold text-[#45D6A5] hover:bg-[#45D6A5]/10 hover:text-[#72E8BE]"
                    >
                        <X className="mr-1.5 h-4 w-4" />
                        Clear
                    </Button>
                )}
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[#82919D]" />

                    <Input
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search expenses..."
                        className="h-11 rounded-xl border-[#30414C] bg-[#182630] pl-10 text-sm text-[#F1F5F9] shadow-none placeholder:text-[#82919D] hover:border-[#526775] focus-visible:border-[#45D6A5] focus-visible:ring-2 focus-visible:ring-[#45D6A5]/15"
                    />
                </div>

                <Select
                    value={category || "all"}
                    onValueChange={(value) =>
                        onCategoryChange(value === "all" ? "" : value)
                    }
                >
                    <SelectTrigger className="h-11 rounded-xl border-[#30414C] bg-[#182630] text-sm text-[#F1F5F9] shadow-none hover:border-[#526775] focus:ring-2 focus:ring-[#45D6A5]/15 data-[state=open]:border-[#45D6A5]">
                        <SelectValue placeholder="All Categories" />
                    </SelectTrigger>

                    <SelectContent className="border-[#30414C] bg-[#202F3A] text-[#F1F5F9]">
                        <SelectItem
                            value="all"
                            className="focus:bg-[#30414C] focus:text-[#45D6A5]"
                        >
                            All Categories
                        </SelectItem>

                        {categories.map((item) => (
                            <SelectItem
                                key={item}
                                value={item}
                                className="focus:bg-[#30414C] focus:text-[#45D6A5]"
                            >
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
                    <SelectTrigger className="h-11 rounded-xl border-[#30414C] bg-[#182630] text-sm text-[#F1F5F9] shadow-none hover:border-[#526775] focus:ring-2 focus:ring-[#45D6A5]/15 data-[state=open]:border-[#45D6A5]">
                        <SelectValue placeholder="All Payment Methods" />
                    </SelectTrigger>

                    <SelectContent className="border-[#30414C] bg-[#202F3A] text-[#F1F5F9]">
                        <SelectItem
                            value="all"
                            className="focus:bg-[#30414C] focus:text-[#45D6A5]"
                        >
                            All Payment Methods
                        </SelectItem>

                        {paymentMethods.map((item) => (
                            <SelectItem
                                key={item}
                                value={item}
                                className="focus:bg-[#30414C] focus:text-[#45D6A5]"
                            >
                                {item}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}
