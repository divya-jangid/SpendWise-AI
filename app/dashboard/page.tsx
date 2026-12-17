
  "use client";

  import { useEffect, useState } from "react";
  import api from "@/api/api";
  import {
    Wallet,
    TrendingDown,
    PiggyBank,
    Receipt,
    ArrowUpRight,
    ShoppingBag,
    RefreshCw,
    ChartColumnIncreasing,
  } from "lucide-react";

  type Transaction = {
    _id: string;
    title: string;
    amount: number;
    category: string;
    paymentMethod: string;
    date: string;
  };

  type Category = {
    _id: string;
    totalAmount: number;
  };

  type MonthlySpending = {
    month: string;
    monthKey: string;
    totalAmount: number;
  };

  type Overview = {
    monthlyBudget: number;
    monthlySpent: number;
    remainingBudget: number;
    totalExpenses: number;
    currency: string;
    categoryBreakdown: Category[];
    monthlySpending: MonthlySpending[];
    recentTransactions: Transaction[];
  };

  const categoryColors = [
    "#45D6A5",
    "#E5BD78",
    "#82AFFF",
    "#B5A0F5",
    "#F18D83",
    "#62C7D8",
    "#E69AC2",
    "#94A3B8",
  ];

  export default function DashboardPage() {
    const [overview, setOverview] = useState<Overview | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchOverview = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/dashboard/overview");

        setOverview(response.data.overview);
      } catch (err) {
        console.error("Dashboard overview error:", err);
        setError("Unable to load dashboard data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      fetchOverview();
    }, []);

    const formatAmount = (amount: number) => {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: overview?.currency || "INR",
        maximumFractionDigits: 0,
      }).format(amount);
    };

    const formatDate = (date: string) => {
      return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    };

    const budgetPercentage =
      overview && overview.monthlyBudget > 0
        ? Math.min(
            (overview.monthlySpent / overview.monthlyBudget) * 100,
            100
          )
        : 0;

    const monthlySpending = overview?.monthlySpending || [];

    const maxMonthlySpending = Math.max(
      ...monthlySpending.map((item) => item.totalAmount),
      1
    );

    const cards = overview
      ? [
          {
            title: "Monthly Budget",
            value: formatAmount(overview.monthlyBudget),
            description: "Your monthly spending limit",
            icon: Wallet,
            color: "#82AFFF",
            bg: "rgba(130, 175, 255, 0.12)",
          },
          {
            title: "Total Spent",
            value: formatAmount(overview.monthlySpent),
            description: `${overview.totalExpenses} transactions this month`,
            icon: TrendingDown,
            color: "#E5BD78",
            bg: "rgba(229, 189, 120, 0.12)",
          },
          {
            title: "Remaining Budget",
            value: formatAmount(overview.remainingBudget),
            description:
              overview.remainingBudget < 0
                ? "You have exceeded your budget"
                : "Available for this month",
            icon: PiggyBank,
            color: "#45D6A5",
            bg: "rgba(69, 214, 165, 0.12)",
          },
          {
            title: "Total Transactions",
            value: String(overview.totalExpenses),
            description: "Expenses this month",
            icon: Receipt,
            color: "#B5A0F5",
            bg: "rgba(181, 160, 245, 0.12)",
          },
        ]
      : [];

    if (loading) {
      return (
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="flex items-center gap-3 text-[#45D6A5]">
            <RefreshCw className="animate-spin" size={20} />
            <span className="font-medium">Loading your dashboard...</span>
          </div>
        </div>
      );
    }

    if (error || !overview) {
      return (
        <div className="rounded-2xl border border-[#F18D83]/20 bg-[#202F3A] p-8 text-center">
          <p className="mb-4 text-[#F18D83]">
            {error || "Dashboard data not found."}
          </p>
          <button
            onClick={fetchOverview}
            className="rounded-xl bg-[#45D6A5] px-5 py-2.5 text-sm font-semibold text-[#101820] transition hover:bg-[#36C394]"
          >
            Try Again
          </button>
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Page Heading */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-3xl">
              Dashboard Overview
            </h1>
            <p className="mt-2 text-sm text-[#94A3B8]">
              Track your spending and manage your money smarter.
            </p>
          </div>

          <button
            onClick={fetchOverview}
            className="flex items-center gap-2 rounded-xl border border-[#30414C] bg-[#202F3A] px-4 py-2.5 text-sm font-semibold text-[#45D6A5] transition hover:border-[#45D6A5]/40 hover:bg-[#263944]"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-[#30414C] bg-[#202F3A] p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#45D6A5]/30 hover:shadow-xl hover:shadow-black/10"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-[#94A3B8]">
                    {card.title}
                  </p>

                  <div
                    className="rounded-xl p-3"
                    style={{ backgroundColor: card.bg, color: card.color }}
                  >
                    <Icon size={21} />
                  </div>
                </div>

                <h2 className="mt-5 text-2xl font-bold tracking-tight text-[#F1F5F9]">
                  {card.value}
                </h2>

                <p className="mt-2 text-xs text-[#82919D]">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Budget + Category */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Budget Overview */}
          <div className="rounded-2xl border border-[#30414C] bg-[#202F3A] p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#F1F5F9]">
                  Budget Overview
                </h2>
                <p className="mt-1 text-sm text-[#82919D]">
                  Your monthly budget progress
                </p>
              </div>

              <div className="rounded-xl bg-[#45D6A5]/10 p-3 text-[#45D6A5]">
                <PiggyBank size={22} />
              </div>
            </div>

            <div className="mt-7 flex items-end justify-between gap-3">
              <div>
                <p className="text-sm text-[#82919D]">Spent this month</p>
                <h3 className="mt-1 text-2xl font-bold text-[#F1F5F9]">
                  {formatAmount(overview.monthlySpent)}
                </h3>
              </div>

              <p className="text-sm font-semibold text-[#45D6A5]">
                {budgetPercentage.toFixed(1)}%
              </p>
            </div>

            <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#30414C]">
              <div
                className="h-full rounded-full bg-[#45D6A5] transition-all duration-500"
                style={{ width: `${budgetPercentage}%` }}
              />
            </div>

            <div className="mt-5 flex justify-between gap-3 text-sm">
              <span className="text-[#82919D]">
                Budget: {formatAmount(overview.monthlyBudget)}
              </span>
              <span
                className={
                  overview.remainingBudget < 0
                    ? "font-semibold text-[#F18D83]"
                    : "font-semibold text-[#45D6A5]"
                }
              >
                {formatAmount(overview.remainingBudget)} left
              </span>
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="rounded-2xl border border-[#30414C] bg-[#202F3A] p-6 shadow-sm">
            <div>
              <h2 className="text-lg font-bold text-[#F1F5F9]">
                Spending by Category
              </h2>
              <p className="mt-1 text-sm text-[#82919D]">
                Where your money goes this month
              </p>
            </div>

            {overview.categoryBreakdown.length === 0 ? (
              <div className="flex min-h-[180px] flex-col items-center justify-center text-center">
                <ShoppingBag size={30} className="text-[#82919D]" />
                <p className="mt-3 text-sm font-medium text-[#CBD5E1]">
                  No category spending yet
                </p>
                <p className="mt-1 text-xs text-[#82919D]">
                  Your category breakdown will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-5">
                {overview.categoryBreakdown.map((category, index) => {
                  const percentage =
                    overview.monthlySpent > 0
                      ? (category.totalAmount / overview.monthlySpent) * 100
                      : 0;

                  const color =
                    categoryColors[index % categoryColors.length];

                  return (
                    <div key={category._id}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                          <span className="text-sm font-medium text-[#CBD5E1]">
                            {category._id}
                          </span>
                        </div>

                        <span className="text-sm font-semibold text-[#F1F5F9]">
                          {formatAmount(category.totalAmount)}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-[#30414C]">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Monthly Spending Chart */}
        <div className="rounded-2xl border border-[#30414C] bg-[#202F3A] p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-[#F1F5F9]">
                  Monthly Spending
                </h2>
                <span className="rounded-full border border-[#45D6A5]/20 bg-[#45D6A5]/10 px-2.5 py-1 text-xs font-semibold text-[#45D6A5]">
                  Last 6 Months
                </span>
              </div>
              <p className="mt-1 text-sm text-[#82919D]">
                Track how your expenses change over time
              </p>
            </div>

            <div className="rounded-xl bg-[#82AFFF]/10 p-3 text-[#82AFFF]">
              <ChartColumnIncreasing size={22} />
            </div>
          </div>

          {monthlySpending.length === 0 ? (
            <div className="flex min-h-[220px] flex-col items-center justify-center text-center">
              <ChartColumnIncreasing size={32} className="text-[#82919D]" />
              <p className="mt-3 text-sm font-medium text-[#CBD5E1]">
                No spending data available
              </p>
            </div>
          ) : (
            <div className="mt-8">
              <div
                className="relative h-[220px] border-b border-[#30414C]"
                style={{
                  backgroundImage:
                    "linear-gradient(to top, #30414C 1px, transparent 1px)",
                  backgroundSize: "100% 25%",
                }}
              >
                <div className="flex h-full items-end justify-around gap-2 px-2 sm:gap-5 sm:px-6">
                  {monthlySpending.map((item, index) => {
                    const percentage =
                      (item.totalAmount / maxMonthlySpending) * 100;

                    const barHeight =
                      item.totalAmount === 0
                        ? 3
                        : Math.max(percentage, 5);

                    const isCurrentMonth =
                      index === monthlySpending.length - 1;

                    return (
                      <div
                        key={item.monthKey}
                        className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                      >
                        <span className="mb-2 whitespace-nowrap text-[10px] font-semibold text-[#94A3B8] sm:text-xs">
                          {formatAmount(item.totalAmount)}
                        </span>

                        <div
                          title={`${item.month}: ${formatAmount(item.totalAmount)}`}
                          aria-label={`${item.month} spending: ${formatAmount(item.totalAmount)}`}
                          className={`w-full max-w-[58px] rounded-t-lg transition-all duration-500 ${
                            isCurrentMonth
                              ? "bg-[#45D6A5] group-hover:bg-[#36C394]"
                              : "bg-[#526D80] group-hover:bg-[#82AFFF]"
                          }`}
                          style={{
                            height: `${barHeight}%`,
                            minHeight: "3px",
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-around gap-2 px-2 pt-3 sm:gap-5 sm:px-6">
                {monthlySpending.map((item, index) => {
                  const isCurrentMonth =
                    index === monthlySpending.length - 1;

                  return (
                    <div
                      key={item.monthKey}
                      className={`flex-1 text-center text-xs font-semibold ${
                        isCurrentMonth
                          ? "text-[#45D6A5]"
                          : "text-[#94A3B8]"
                      }`}
                    >
                      {item.month}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="overflow-hidden rounded-2xl border border-[#30414C] bg-[#202F3A] shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#30414C] p-6">
            <div>
              <h2 className="text-lg font-bold text-[#F1F5F9]">
                Recent Transactions
              </h2>
              <p className="mt-1 text-sm text-[#82919D]">
                Your latest expense records
              </p>
            </div>

            <a
              href="/dashboard/expenses"
              className="flex items-center gap-1 text-sm font-semibold text-[#45D6A5] transition hover:text-[#72E8BE]"
            >
              View All
              <ArrowUpRight size={16} />
            </a>
          </div>

          {overview.recentTransactions.length === 0 ? (
            <div className="p-10 text-center">
              <Receipt size={30} className="mx-auto text-[#82919D]" />
              <p className="mt-3 text-sm font-medium text-[#CBD5E1]">
                No transactions found
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full text-left">
                  <thead className="bg-[#182630]">
                    <tr className="text-xs uppercase tracking-wide text-[#82919D]">
                      <th className="px-6 py-4 font-semibold">Expense</th>
                      <th className="px-6 py-4 font-semibold">Category</th>
                      <th className="px-6 py-4 font-semibold">Payment</th>
                      <th className="px-6 py-4 font-semibold">Date</th>
                      <th className="px-6 py-4 text-right font-semibold">
                        Amount
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {overview.recentTransactions.map((transaction) => (
                      <tr
                        key={transaction._id}
                        className="border-t border-[#30414C] transition hover:bg-[#263944]"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-[#45D6A5]/10 p-2.5 text-[#45D6A5]">
                              <ShoppingBag size={17} />
                            </div>
                            <span className="text-sm font-semibold text-[#F1F5F9]">
                              {transaction.title}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-sm text-[#94A3B8]">
                          {transaction.category}
                        </td>

                        <td className="px-6 py-4 text-sm text-[#94A3B8]">
                          {transaction.paymentMethod}
                        </td>

                        <td className="px-6 py-4 text-sm text-[#94A3B8]">
                          {formatDate(transaction.date)}
                        </td>

                        <td className="px-6 py-4 text-right text-sm font-bold text-[#F1F5F9]">
                          {formatAmount(transaction.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="divide-y divide-[#30414C] sm:hidden">
                {overview.recentTransactions.map((transaction) => (
                  <div
                    key={transaction._id}
                    className="flex items-center justify-between gap-3 p-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="rounded-xl bg-[#45D6A5]/10 p-3 text-[#45D6A5]">
                        <ShoppingBag size={18} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#F1F5F9]">
                          {transaction.title}
                        </p>
                        <p className="mt-1 text-xs text-[#82919D]">
                          {transaction.category} · {formatDate(transaction.date)}
                        </p>
                      </div>
                    </div>

                    <p className="shrink-0 text-sm font-bold text-[#F1F5F9]">
                      {formatAmount(transaction.amount)}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }
