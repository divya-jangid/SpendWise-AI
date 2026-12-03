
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
    href: "/dashboard/insights",
    icon: Sparkles,
  },
  {
    name: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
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
        className="fixed left-4 top-4 z-40 rounded-xl border border-[#E9E5F2] bg-white p-2.5 text-[#29243A] shadow-sm lg:hidden"
        aria-label="Open sidebar"
      >
        <Menu size={21} />
      </button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-[260px] flex-col border-r border-[#EEEAF5] bg-white transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-[82px] items-center justify-between border-b border-[#F0EDF5] px-6">
          <Link
            href="/dashboard"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7655D9] text-white">
              <WalletCards size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-[#29243A]">
                SpendWise
              </h1>
              <p className="text-[11px] font-medium tracking-wider text-[#928BA3]">
                AI FINANCE TRACKER
              </p>
            </div>
          </Link>

          <button
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-2 text-[#777386] hover:bg-[#F5F2FA] lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-3 text-[11px] font-semibold uppercase tracking-[1.5px] text-[#A39DB2]">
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
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-[#F0EBFF] text-[#7655D9]"
                      : "text-[#777386] hover:bg-[#F8F6FC] hover:text-[#29243A]"
                  }`}
                >
                  <Icon size={19} strokeWidth={2} />
                  <span>{item.name}</span>

                  {item.name === "AI Insights" && (
                    <span className="ml-auto rounded-md bg-[#EAE2FF] px-2 py-0.5 text-[10px] font-semibold text-[#7655D9]">
                      AI
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Information */}
        <div className="border-t border-[#F0EDF5] p-4">
          <div className="rounded-xl bg-[#F8F6FC] p-4">
            <div className="mb-2 flex items-center gap-2">
              <Sparkles size={17} className="text-[#7655D9]" />
              <p className="text-sm font-semibold text-[#29243A]">
                Smart Finance
              </p>
            </div>

            <p className="text-xs leading-relaxed text-[#858094]">
              Track smarter, save better and take control of your money.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
