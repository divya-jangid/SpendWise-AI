
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  ReceiptText,
  Wallet,
  ChartNoAxesCombined,
  Sparkles,
  Settings,
  WalletCards,
  Menu,
  X,
  ArrowUpRight,
  Repeat,
} from "lucide-react";

const navigation = [
  {
    name: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Expenses",
    href: "/dashboard/expenses",
    icon: ReceiptText,
  },
  {
    name: "Budgets",
    href: "/dashboard/budgets",
    icon: Wallet,
  },
  {
    name: "Analytics",
    href: "/dashboard/analytics",
    icon: ChartNoAxesCombined,
  },
  {
    name: "AI Insights",
    href: "/dashboard/ai-insights",
    icon: Sparkles,
  },
  {
    name: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
  },

  {
    name: "Recurring Expenses",
    href: "/dashboard/recurring-expenses",
    icon: Repeat,
  },
  
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed left-4 top-4 z-40 rounded-xl border border-[#30414C] bg-[#1D2A35] p-2.5 text-[#F1F5F9] shadow-lg transition hover:bg-[#263844] lg:hidden"
        aria-label="Open sidebar"
      >
        <Menu size={21} />
      </button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-[260px] flex-col border-r border-[#2B3B46] bg-[#182630] transition-transform duration-300 ${isOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-[#2B3B46] px-6">
          <Link
            href="/dashboard"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#45D6A5] text-[#10231D] shadow-[0_4px_18px_rgba(69,214,165,0.15)]">
              <WalletCards size={22} strokeWidth={2.2} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-[#F1F5F9]">
                SpendWise
                <span className="text-[#45D6A5]">.</span>
              </h1>
              <p className="mt-0.5 text-[10px] font-semibold tracking-[1.7px] text-[#82949F]">
                AI FINANCE TRACKER
              </p>
            </div>
          </Link>

          <button
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-2 text-[#94A3B8] transition hover:bg-[#263844] hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[1.8px] text-[#748692]">
            Workspace
          </p>

          <nav className="space-y-1.5">
            {navigation.map((item) => {
              const Icon = item.icon;

              const isActive =
                item.href === "/dashboard"
                  ? pathname === item.href
                  : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-all duration-200 ${isActive
                      ? "bg-[#263F43] text-[#65E0B5] shadow-sm"
                      : "text-[#9BAAB4] hover:bg-[#22343E] hover:text-[#F1F5F9]"
                    }`}
                >
                  {isActive && (
                    <span className="absolute bottom-2.5 left-0 top-2.5 w-[3px] rounded-r-full bg-[#45D6A5]" />
                  )}

                  <Icon
                    size={19}
                    strokeWidth={isActive ? 2.2 : 1.8}
                    className={`shrink-0 transition-colors ${isActive
                        ? "text-[#45D6A5]"
                        : "text-[#82949F] group-hover:text-[#B9D1D8]"
                      }`}
                  />

                  <span>{item.name}</span>

                  {item.name === "AI Insights" && (
                    <span className="ml-auto rounded-md border border-[#3A665C] bg-[#23443D] px-2 py-0.5 text-[9px] font-bold tracking-wider text-[#70E5BC]">
                      AI
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Information */}
        <div className="shrink-0 border-t border-[#2B3B46] p-4">
          <div className="relative overflow-hidden rounded-xl border border-[#344B50] bg-gradient-to-br from-[#233D3B] to-[#202F3A] p-4">
            <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-[#45D6A5]/10 blur-2xl" />

            <div className="relative">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#45D6A5]/15 text-[#65E0B5]">
                    <Sparkles size={17} />
                  </div>

                  <p className="text-sm font-semibold text-[#E8F5F0]">
                    Smart Finance
                  </p>
                </div>

                <ArrowUpRight size={15} className="text-[#78BBA4]" />
              </div>

              <p className="text-xs leading-relaxed text-[#A8BDB8]">
                Track smarter, save better and take control of your money.
              </p>

              <div className="mt-4 h-1 overflow-hidden rounded-full bg-[#344D4B]">
                <div className="h-full w-2/3 rounded-full bg-[#45D6A5]" />
              </div>
            </div>
          </div>

          <p className="mt-4 text-center text-[10px] font-medium tracking-wide text-[#647783]">
            SPENDWISE AI · PERSONAL FINANCE
          </p>
        </div>
      </aside>
    </>
  );
}
