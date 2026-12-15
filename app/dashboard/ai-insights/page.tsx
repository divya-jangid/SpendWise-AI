
"use client";

import { useCallback, useEffect, useState } from "react";
import api from "@/api/api";
import { toast } from "sonner";

import {
  Sparkles,
  BrainCircuit,
  Lightbulb,
  Wallet,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Target,
} from "lucide-react";

type BudgetCategory = {
  category: string;
  budgetAmount: number;
  spent: number;
  remaining: number;
  percentageUsed: number | null;
};

type BudgetData = {
  month: string;
  currency: string;
  overallBudget: number;
  totalSpent: number;
  remainingBudget: number;
  categoryBreakdown: BudgetCategory[];
};

type AdviceTip = {
  title: string;
  description: string;
  category: string;
  priority: "High" | "Medium" | "Low";
};

type AdvisorResponse = {
  success: boolean;
  budgetData: BudgetData;
  advice: {
    summary: string;
    tips: AdviceTip[];
  };
};

const formatCurrency = (amount: number, currency = "INR") => {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("en-IN")}`;
  }
};

const formatMonth = (month: string) => {
  const [year, monthNumber] = month.split("-");

  return new Date(
    Number(year),
    Number(monthNumber) - 1
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
};

const priorityStyles = {
  High: "border-[#F08080]/30 bg-[#F08080]/10 text-[#F08080]",
  Medium: "border-[#E5BD78]/30 bg-[#E5BD78]/10 text-[#E5BD78]",
  Low: "border-[#45D6A5]/30 bg-[#45D6A5]/10 text-[#45D6A5]",
};

export default function AIInsightsPage() {
  const [data, setData] = useState<AdvisorResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAdvice = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await api.get("/ai-advisor");

      if (response.data.success) {
        setData(response.data);
      } else {
        toast.error(
          response.data.message || "Unable to generate AI insights"
        );
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
        "Failed to generate AI insights"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAdvice();
  }, [fetchAdvice]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="h-9 w-9 animate-spin text-[#45D6A5]" />
        <p className="text-sm text-[#94A3B8]">
          AI is analyzing your spending...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-2xl border border-[#30414C] bg-[#182630] p-10 text-center">
        <BrainCircuit className="mx-auto mb-4 h-10 w-10 text-[#45D6A5]" />

        <h2 className="text-xl font-semibold text-white">
          AI Insights unavailable
        </h2>

        <p className="mt-2 text-sm text-[#94A3B8]">
          We couldn't generate your budget advice.
          Please try again.
        </p>

        <button
          onClick={() => fetchAdvice(true)}
          disabled={refreshing}
          className="mt-6 rounded-xl bg-[#45D6A5] px-5 py-2.5 text-sm font-semibold text-[#101820] disabled:opacity-60"
        >
          Try Again
        </button>
      </div>
    );
  }

  const { budgetData, advice } = data;

  const spentPercentage =
    budgetData.overallBudget > 0
      ? (budgetData.totalSpent / budgetData.overallBudget) * 100
      : 0;

  const remainingPercentage = Math.max(
    0,
    Math.min(100, 100 - spentPercentage)
  );

  return (
    <div className="space-y-7 pb-8 text-[#F1F5F9]">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="rounded-lg bg-[#45D6A5]/10 p-2">
              <Sparkles className="h-5 w-5 text-[#45D6A5]" />
            </span>

            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#45D6A5]">
              AI Powered Financial Guidance
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            AI Budget Advisor
          </h1>

          <p className="mt-1 text-sm text-[#94A3B8]">
            Smart suggestions to understand your spending and save better.
          </p>
        </div>

        <button
          onClick={() => fetchAdvice(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 self-start rounded-xl border border-[#30414C] bg-[#182630] px-4 py-2.5 text-sm font-medium text-[#CBD5E1] transition hover:border-[#45D6A5]/50 hover:text-[#45D6A5] disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh Advice
        </button>
      </div>

      {/* AI SUMMARY */}
      <div className="relative overflow-hidden rounded-2xl border border-[#45D6A5]/20 bg-gradient-to-br from-[#1B403B] via-[#182F32] to-[#182630] p-6 sm:p-7">
        <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[#45D6A5]/10 blur-3xl" />

        <div className="relative">
          <div className="mb-4 flex items-center gap-3">
            <span className="rounded-xl bg-[#45D6A5]/15 p-3">
              <BrainCircuit className="h-6 w-6 text-[#45D6A5]" />
            </span>

            <div>
              <h2 className="font-semibold text-white">
                Your AI Financial Summary
              </h2>

              <p className="text-xs text-[#A7C7BD]">
                {formatMonth(budgetData.month)}
              </p>
            </div>
          </div>

          <p className="max-w-4xl text-sm leading-7 text-[#D5E8E1] sm:text-base">
            {advice.summary}
          </p>

          <div className="mt-5 flex items-center gap-2 text-xs text-[#A7C7BD]">
            <Sparkles className="h-4 w-4" />
            Generated using your actual budget and expense data.
          </div>
        </div>
      </div>

      {/* BUDGET SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-[#30414C] bg-[#182630] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#94A3B8]">
              Monthly Budget
            </span>
            <span className="rounded-xl bg-[#82AFFF]/10 p-2.5">
              <Wallet className="h-5 w-5 text-[#82AFFF]" />
            </span>
          </div>

          <h2 className="mt-5 text-2xl font-bold">
            {formatCurrency(
              budgetData.overallBudget,
              budgetData.currency
            )}
          </h2>
        </div>

        <div className="rounded-2xl border border-[#30414C] bg-[#182630] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#94A3B8]">
              Total Spent
            </span>
            <span className="rounded-xl bg-[#F08080]/10 p-2.5">
              <TrendingUp className="h-5 w-5 text-[#F08080]" />
            </span>
          </div>

          <h2 className="mt-5 text-2xl font-bold">
            {formatCurrency(
              budgetData.totalSpent,
              budgetData.currency
            )}
          </h2>
        </div>

        <div className="rounded-2xl border border-[#30414C] bg-[#182630] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#94A3B8]">
              Remaining Budget
            </span>
            <span className="rounded-xl bg-[#45D6A5]/10 p-2.5">
              <TrendingDown className="h-5 w-5 text-[#45D6A5]" />
            </span>
          </div>

          <h2 className={`mt-5 text-2xl font-bold ${
            budgetData.remainingBudget < 0
              ? "text-[#F08080]"
              : "text-[#45D6A5]"
          }`}>
            {formatCurrency(
              budgetData.remainingBudget,
              budgetData.currency
            )}
          </h2>
        </div>

        <div className="rounded-2xl border border-[#30414C] bg-[#182630] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#94A3B8]">
              Budget Used
            </span>
            <span className="rounded-xl bg-[#E5BD78]/10 p-2.5">
              <Target className="h-5 w-5 text-[#E5BD78]" />
            </span>
          </div>

          <h2 className="mt-5 text-2xl font-bold">
            {spentPercentage.toFixed(1)}%
          </h2>
        </div>
      </div>

      {/* OVERALL PROGRESS */}
      <div className="rounded-2xl border border-[#30414C] bg-[#182630] p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">
              Overall Budget Progress
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Your monthly spending against your overall budget.
            </p>
          </div>

          <span className="text-sm font-bold text-[#45D6A5]">
            {spentPercentage.toFixed(1)}%
          </span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-[#30414C]">
          <div
            className={`h-full rounded-full transition-all ${
              spentPercentage > 90
                ? "bg-[#F08080]"
                : spentPercentage >= 70
                  ? "bg-[#E5BD78]"
                  : "bg-[#45D6A5]"
            }`}
            style={{
              width: `${Math.min(spentPercentage, 100)}%`,
            }}
          />
        </div>

        <div className="mt-3 flex justify-between text-xs text-[#94A3B8]">
          <span>Spent: {formatCurrency(budgetData.totalSpent, budgetData.currency)}</span>
          <span>
            {remainingPercentage.toFixed(1)}% budget remaining
          </span>
        </div>
      </div>

      {/* AI SAVING TIPS */}
      <div>
        <div className="mb-5 flex items-center gap-3">
          <span className="rounded-xl bg-[#E5BD78]/10 p-2.5">
            <Lightbulb className="h-5 w-5 text-[#E5BD78]" />
          </span>

          <div>
            <h2 className="text-lg font-semibold">
              Your Personalized Saving Tips
            </h2>
            <p className="text-sm text-[#94A3B8]">
              Three suggestions generated from your financial data.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {advice.tips.map((tip, index) => (
            <div
              key={`${tip.title}-${index}`}
              className="rounded-2xl border border-[#30414C] bg-[#182630] p-5 transition hover:border-[#45D6A5]/40"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#45D6A5]/10 text-sm font-bold text-[#45D6A5]">
                  {index + 1}
                </span>

                <span
                  className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
                    priorityStyles[tip.priority] ||
                    priorityStyles.Medium
                  }`}
                >
                  {tip.priority} Priority
                </span>
              </div>

              <h3 className="text-base font-semibold leading-6 text-white">
                {tip.title}
              </h3>

              <p className="mt-3 text-sm leading-6 text-[#94A3B8]">
                {tip.description}
              </p>

              <div className="mt-5 flex items-center gap-2 border-t border-[#30414C] pt-4">
                <Target className="h-4 w-4 text-[#82AFFF]" />
                <span className="text-xs text-[#82AFFF]">
                  {tip.category}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CATEGORY BUDGET ANALYSIS */}
      <div className="rounded-2xl border border-[#30414C] bg-[#182630] p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <span className="rounded-xl bg-[#82AFFF]/10 p-2.5">
            <Target className="h-5 w-5 text-[#82AFFF]" />
          </span>

          <div>
            <h2 className="text-lg font-semibold">
              Category Budget Analysis
            </h2>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Compare your category budgets with actual expenses.
            </p>
          </div>
        </div>

        {budgetData.categoryBreakdown.length === 0 ? (
          <div className="rounded-xl border border-[#30414C] bg-[#202F3A] p-6 text-center">
            <AlertTriangle className="mx-auto mb-3 h-7 w-7 text-[#E5BD78]" />
            <p className="text-sm text-[#CBD5E1]">
              No category budgets or expenses are available for this month.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {budgetData.categoryBreakdown.map((item) => {
              const percentage = item.percentageUsed ?? 0;

              const progressColor =
                percentage > 90
                  ? "bg-[#F08080]"
                  : percentage >= 70
                    ? "bg-[#E5BD78]"
                    : "bg-[#45D6A5]";

              return (
                <div key={item.category}>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-[#F1F5F9]">
                        {item.category}
                      </p>
                      <p className="mt-1 text-xs text-[#94A3B8]">
                        Spent: {formatCurrency(item.spent, budgetData.currency)}
                        {" · "}
                        Budget: {item.budgetAmount > 0
                          ? formatCurrency(item.budgetAmount, budgetData.currency)
                          : "Not set"}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-semibold">
                        {item.percentageUsed !== null
                          ? `${percentage.toFixed(1)}%`
                          : "No budget"}
                      </p>

                      {item.budgetAmount > 0 && (
                        <p className={`mt-1 text-xs ${
                          item.remaining < 0
                            ? "text-[#F08080]"
                            : "text-[#94A3B8]"
                        }`}>
                          {item.remaining < 0
                            ? `${formatCurrency(Math.abs(item.remaining), budgetData.currency)} over budget`
                            : `${formatCurrency(item.remaining, budgetData.currency)} left`}
                        </p>
                      )}
                    </div>
                  </div>

                  {item.budgetAmount > 0 ? (
                    <div className="h-2.5 overflow-hidden rounded-full bg-[#30414C]">
                      <div
                        className={`h-full rounded-full transition-all ${progressColor}`}
                        style={{
                          width: `${Math.min(percentage, 100)}%`,
                        }}
                      />
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-[#E5BD78]">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Set a category budget to track its limit.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* FOOTER */}
      <div className="flex items-start gap-3 rounded-xl border border-[#30414C] bg-[#182630]/60 p-4">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#45D6A5]" />
        <p className="text-xs leading-5 text-[#94A3B8]">
          AI suggestions are based on your recorded expenses and budgets.
          Review the suggestions and make your own financial decisions.
          Your financial records are not changed automatically.
        </p>
      </div>

    </div>
  );
}
