
"use client";

import { usePathname } from "next/navigation";
import { Bell, ChevronRight, CircleUserRound } from "lucide-react";

const pageDetails: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: "Overview",
    subtitle: "Your personal finance overview",
  },
  "/dashboard/expenses": {
    title: "Expenses",
    subtitle: "Track and manage your expenses",
  },
  "/dashboard/budgets": {
    title: "Budgets",
    subtitle: "Manage your monthly budgets",
  },
  "/dashboard/analytics": {
    title: "Analytics",
    subtitle: "Understand your spending patterns",
  },
  "/dashboard/insights": {
    title: "AI Insights",
    subtitle: "Smart insights for better financial decisions",
  },
  "/dashboard/settings": {
    title: "Settings",
    subtitle: "Manage your account preferences",
  },
};

export default function Header() {
  const pathname = usePathname();

  const currentPage =
    pageDetails[pathname] || {
      title: "Dashboard",
      subtitle: "Manage your personal finances",
    };

  return (
    <header className="sticky top-0 z-30 flex min-h-[82px] items-center justify-between border-b border-[#2B3B46] bg-[#101820]/95 px-5 py-4 backdrop-blur-xl sm:px-8 lg:px-10">
      {/* Page Information */}
      <div className="ml-12 lg:ml-0">
        <div className="mb-1 flex items-center gap-2 text-xs text-[#82949F]">
          <span>Workspace</span>
          <ChevronRight size={13} className="text-[#5D727E]" />
          <span className="font-medium text-[#65DDB3]">
            {currentPage.title}
          </span>
        </div>

        <h1 className="text-lg font-bold tracking-tight text-[#F1F5F9] sm:text-xl">
          {currentPage.title}
        </h1>

        <p className="hidden text-xs text-[#94A3B8] sm:block">
          {currentPage.subtitle}
        </p>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3 sm:gap-5">
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl border border-[#30414C] bg-[#1D2A35] p-2.5 text-[#9BAAB4] transition-all hover:border-[#45645F] hover:bg-[#263844] hover:text-[#65DDB3]"
        >
          <Bell size={19} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-[#1D2A35] bg-[#E5BD78]" />
        </button>

        <div className="hidden h-9 w-px bg-[#30414C] sm:block" />

        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#3B5B55] bg-[#263F43] text-[#65DDB3]">
            <CircleUserRound size={23} />
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-[#F1F5F9]">
              My Account
            </p>
            <p className="text-xs text-[#94A3B8]">
              Personal Finance
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
