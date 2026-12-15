
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { signOut } from "next-auth/react";

import {
  Bell,
  ChevronRight,
  CircleUserRound,
  ChevronDown,
  Settings,
  LogOut,
} from "lucide-react";

import api from "@/api/api";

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
  "/dashboard/ai-insights": {
    title: "AI Insights",
    subtitle: "Smart insights for better financial decisions",
  },
  "/dashboard/settings": {
    title: "Settings",
    subtitle: "Manage your account preferences",
  },
};

export default function Header({
  initialUserName,
}: {
  initialUserName: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [userName, setUserName] = useState(initialUserName || "My Account");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const fetchUserName = async () => {
      try {
        const response = await api.get("/settings");

        if (response.data.success && response.data.user?.name) {
          setUserName(response.data.user.name);
        }
      } catch (error) {
        console.error("Fetch header user error:", error);
      }
    };

    fetchUserName();
  }, []);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await signOut({ redirectTo: "/" });
    } catch (error) {
      console.error("Logout error:", error);
      setLoggingOut(false);
    }
  };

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

        {/* Profile Dropdown */}
        <div className="relative">

          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-expanded={isMenuOpen}
            aria-label="Open account menu"
            className="flex items-center gap-2.5 rounded-xl p-1.5 transition-colors hover:bg-[#1D2A35]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#3B5B55] bg-[#263F43] text-[#65DDB3]">
              <CircleUserRound size={23} />
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-[150px] truncate text-sm font-semibold text-[#F1F5F9]">
                {userName}
              </p>
              <p className="text-xs text-[#94A3B8]">
                Personal Finance
              </p>
            </div>

            <ChevronDown
              size={16}
              className={`hidden text-[#94A3B8] transition-transform sm:block ${
                isMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 top-full z-50 mt-3 w-56 overflow-hidden rounded-xl border border-[#30414C] bg-[#182630] p-2 shadow-xl">

              <div className="border-b border-[#30414C] px-3 py-3">
                <p className="truncate text-sm font-semibold text-[#F1F5F9]">
                  {userName}
                </p>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  Personal Finance
                </p>
              </div>

              <Link
                href="/dashboard/settings"
                onClick={() => setIsMenuOpen(false)}
                className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#CBD5E1] transition-colors hover:bg-[#263844] hover:text-[#65DDB3]"
              >
                <Settings size={17} />
                Settings
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#F08080] transition-colors hover:bg-[#F08080]/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LogOut size={17} />
                {loggingOut ? "Logging out..." : "Logout"}
              </button>

            </div>
          )}
        </div>
      </div>
    </header>
  );
}
