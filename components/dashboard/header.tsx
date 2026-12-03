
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
    <header className="sticky top-0 z-30 flex min-h-[82px] items-center justify-between border-b border-[#EEEAF5] bg-white/95 px-5 py-4 backdrop-blur-md sm:px-8 lg:px-10">
      {/* Page Information */}
      <div className="ml-12 lg:ml-0">
        <div className="mb-1 flex items-center gap-2 text-xs text-[#9A94A8]">
          <span>Workspace</span>
          <ChevronRight size={13} />
          <span className="font-medium text-[#7655D9]">
            {currentPage.title}
          </span>
        </div>

        <h1 className="text-lg font-bold text-[#29243A] sm:text-xl">
          {currentPage.title}
        </h1>

        <p className="hidden text-xs text-[#898397] sm:block">
          {currentPage.subtitle}
        </p>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3 sm:gap-5">
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl border border-[#EEEAF5] p-2.5 text-[#777386] transition hover:bg-[#F8F6FC] hover:text-[#7655D9]"
        >
          <Bell size={19} />
        </button>

        <div className="hidden h-9 w-px bg-[#EEEAF5] sm:block" />

        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F0EBFF] text-[#7655D9]">
            <CircleUserRound size={23} />
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-[#29243A]">
              My Account
            </p>
            <p className="text-xs text-[#9690A4]">
              Personal Finance
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
