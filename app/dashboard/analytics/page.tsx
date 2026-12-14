
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import api from "@/api/api";
import { toast } from "sonner";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  ChartNoAxesCombined,
  CircleDollarSign,
  Lightbulb,
  Loader2,
  RefreshCw,
  Sparkles,
  Wallet,
  AlertTriangle,
} from "lucide-react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

type CategoryData = {
  category: string;
  currentMonth: number;
  previousMonth: number;
  difference: number;
  percentageChange: number | null;
  trend: "increased" | "decreased" | "unchanged";
};

type MonthlyData = {
  _id: string;
  totalAmount: number;
};

type AlertData = {
  category: string;
  message: string;
  percentageChange: number;
};

type AnalyticsData = {
  currentMonth: {
    month: string;
    totalSpent: number;
  };
  previousMonth: {
    month: string;
    totalSpent: number;
  };
  monthlyComparison: {
    difference: number;
    percentageChange: number | null;
    trend: "increased" | "decreased" | "unchanged";
  };
  categoryBreakdown: CategoryData[];
  monthlySpending: MonthlyData[];
  alerts: AlertData[];
};

const COLORS = [
  "#45D6A5",
  "#82AFFF",
  "#E5BD78",
  "#A78BFA",
  "#F08080",
  "#38BDF8",
  "#F59E0B",
  "#E879F9",
  "#2DD4BF",
  "#94A3B8",
  "#FB923C",
];

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const formatMonth = (month: string) => {
  const [year, monthNumber] = month.split("-");
  return new Date(
    Number(year),
    Number(monthNumber) - 1
  ).toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  });
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-[#40545F] bg-[#182630] px-4 py-3 shadow-2xl">
      <p className="mb-2 text-xs text-[#94A3B8]">{label}</p>
      {payload.map((item: any) => (
        <div key={item.dataKey} className="flex items-center gap-2 text-sm">
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: item.color }}
          />
          <span className="text-[#CBD5E1]">{item.name}:</span>
          <span className="font-semibold text-white">
            {formatCurrency(Number(item.value))}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAnalytics = useCallback(async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);

      const response = await api.get("/analytics");

      if (response.data.success) {
        setAnalytics(response.data.analytics);
      } else {
        toast.error(response.data.message || "Unable to load analytics");
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to load analytics"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const categoryData = useMemo(
    () => analytics?.categoryBreakdown || [],
    [analytics]
  );

  const totalCategorySpending = categoryData.reduce(
    (total, item) => total + item.currentMonth,
    0
  );

  const donutData = categoryData
    .filter((item) => item.currentMonth > 0)
    .map((item) => ({
      name: item.category,
      value: item.currentMonth,
    }));

  const comparisonData = categoryData.map((item) => ({
    category: item.category,
    current: item.currentMonth,
    previous: item.previousMonth,
  }));

  const monthlyChartData = (analytics?.monthlySpending || []).map(
    (item) => ({
      month: formatMonth(item._id),
      spending: item.totalAmount,
    })
  );

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#45D6A5]" />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="rounded-2xl border border-[#30414C] bg-[#182630] p-10 text-center">
        <Activity className="mx-auto mb-3 h-10 w-10 text-[#45D6A5]" />
        <h2 className="text-lg font-semibold text-white">
          Analytics unavailable
        </h2>
        <p className="mt-2 text-sm text-[#94A3B8]">
          We couldn't load your spending data.
        </p>
        <button
          onClick={() => fetchAnalytics(true)}
          className="mt-5 rounded-xl bg-[#45D6A5] px-5 py-2.5 text-sm font-semibold text-[#101820]"
        >
          Try Again
        </button>
      </div>
    );
  }

  const comparison = analytics.monthlyComparison;

  const trendColor =
    comparison.trend === "increased"
      ? "#F08080"
      : comparison.trend === "decreased"
        ? "#45D6A5"
        : "#94A3B8";

  const monthDifferenceLabel =
    comparison.trend === "increased"
      ? "Spending increased"
      : comparison.trend === "decreased"
        ? "Spending decreased"
        : "No spending change";

  const topCategory = [...categoryData].sort(
    (a, b) => b.currentMonth - a.currentMonth
  )[0];

  return (
    <div className="space-y-7 pb-8 text-[#F1F5F9]">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="rounded-lg bg-[#45D6A5]/10 p-2">
              <ChartNoAxesCombined className="h-5 w-5 text-[#45D6A5]" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#45D6A5]">
              Financial Overview
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Spending Analytics
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Understand your money habits and track where your money goes.
          </p>
        </div>

        <button
          onClick={() => fetchAnalytics(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 self-start rounded-xl border border-[#30414C] bg-[#182630] px-4 py-2.5 text-sm font-medium text-[#CBD5E1] transition hover:border-[#45D6A5]/50 hover:text-[#45D6A5] disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh Data
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="relative overflow-hidden rounded-2xl border border-[#45D6A5]/20 bg-gradient-to-br from-[#1B403B] via-[#182F32] to-[#182630] p-5">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#45D6A5]/10 blur-2xl" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#B5CFC7]">
                Total Spent
              </span>
              <span className="rounded-xl bg-[#45D6A5]/15 p-2.5">
                <Wallet className="h-5 w-5 text-[#45D6A5]" />
              </span>
            </div>
            <h2 className="mt-5 text-3xl font-bold tracking-tight">
              {formatCurrency(analytics.currentMonth.totalSpent)}
            </h2>
            <p className="mt-2 text-xs text-[#A7C7BD]">
              {formatMonth(analytics.currentMonth.month)}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#30414C] bg-[#182630] p-5 transition hover:border-[#82AFFF]/40">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#94A3B8]">
              Previous Month
            </span>
            <span className="rounded-xl bg-[#82AFFF]/10 p-2.5">
              <CalendarDays className="h-5 w-5 text-[#82AFFF]" />
            </span>
          </div>
          <h2 className="mt-5 text-3xl font-bold tracking-tight">
            {formatCurrency(analytics.previousMonth.totalSpent)}
          </h2>
          <p className="mt-2 text-xs text-[#94A3B8]">
            {formatMonth(analytics.previousMonth.month)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#30414C] bg-[#182630] p-5 transition hover:border-[#E5BD78]/40">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#94A3B8]">
              Spending Difference
            </span>
            <span className="rounded-xl bg-[#E5BD78]/10 p-2.5">
              <CircleDollarSign className="h-5 w-5 text-[#E5BD78]" />
            </span>
          </div>
          <h2 className="mt-5 text-3xl font-bold tracking-tight">
            {formatCurrency(Math.abs(comparison.difference))}
          </h2>
          <p className="mt-2 text-xs" style={{ color: trendColor }}>
            {monthDifferenceLabel}
          </p>
        </div>

        <div className="rounded-2xl border border-[#30414C] bg-[#182630] p-5 transition hover:border-[#A78BFA]/40">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#94A3B8]">
              Top Spending Category
            </span>
            <span className="rounded-xl bg-[#A78BFA]/10 p-2.5">
              <Sparkles className="h-5 w-5 text-[#A78BFA]" />
            </span>
          </div>
          <h2 className="mt-5 truncate text-2xl font-bold">
            {topCategory?.category || "No data"}
          </h2>
          <p className="mt-2 text-xs text-[#94A3B8]">
            {topCategory
              ? formatCurrency(topCategory.currentMonth)
              : "No spending recorded"}
          </p>
        </div>
      </div>

      {/* MAIN CHART + CATEGORY DONUT */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

        {/* MONTHLY TREND */}
        <div className="rounded-2xl border border-[#30414C] bg-[#182630] p-5 sm:p-6 xl:col-span-2">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">
                Monthly Spending Trend
              </h2>
              <p className="mt-1 text-sm text-[#94A3B8]">
                Compare your recorded monthly expenses.
              </p>
            </div>
            <span className="rounded-lg border border-[#30414C] bg-[#202F3A] px-3 py-1.5 text-xs text-[#94A3B8]">
              Month-wise
            </span>
          </div>

          {monthlyChartData.length === 0 ? (
            <div className="flex h-[280px] items-center justify-center text-sm text-[#94A3B8]">
              No monthly spending data available.
            </div>
          ) : (
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={monthlyChartData}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="spendingGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#45D6A5"
                        stopOpacity={0.32}
                      />
                      <stop
                        offset="95%"
                        stopColor="#45D6A5"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="#30414C"
                    strokeDasharray="4 5"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    stroke="#94A3B8"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis
                    stroke="#94A3B8"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11 }}
                    tickFormatter={(value) => `₹${value}`}
                    width={65}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="spending"
                    name="Spending"
                    stroke="#45D6A5"
                    strokeWidth={3}
                    fill="url(#spendingGradient)"
                    activeDot={{
                      r: 6,
                      fill: "#45D6A5",
                      stroke: "#182630",
                      strokeWidth: 3,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="mt-4 flex items-center gap-2 border-t border-[#30414C] pt-4 text-xs text-[#94A3B8]">
            <Activity className="h-4 w-4 text-[#45D6A5]" />
            Showing actual expense records returned by Analytics API.
          </div>
        </div>

        {/* CATEGORY DONUT */}
        <div className="rounded-2xl border border-[#30414C] bg-[#182630] p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-semibold">Category Distribution</h2>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Where your money goes this month.
            </p>
          </div>

          {donutData.length === 0 ? (
            <div className="flex h-[220px] items-center justify-center text-sm text-[#94A3B8]">
              No category spending available.
            </div>
          ) : (
            <>
              <div className="relative mx-auto mt-3 h-[220px] w-full max-w-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={68}
                      outerRadius={95}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {donutData.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xs text-[#94A3B8]">Total Spent</span>
                  <span className="mt-1 text-xl font-bold">
                    {formatCurrency(totalCategorySpending)}
                  </span>
                </div>
              </div>

              <div className="mt-2 space-y-3">
                {donutData.map((item, index) => {
                  const percentage =
                    totalCategorySpending > 0
                      ? (item.value / totalCategorySpending) * 100
                      : 0;

                  return (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{
                            background: COLORS[index % COLORS.length],
                          }}
                        />
                        <span className="truncate text-sm text-[#CBD5E1]">
                          {item.name}
                        </span>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-semibold">
                          {formatCurrency(item.value)}
                        </p>
                        <p className="text-[11px] text-[#94A3B8]">
                          {percentage.toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* CATEGORY COMPARISON */}
      <div className="rounded-2xl border border-[#30414C] bg-[#182630] p-5 sm:p-6">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold">
              Category-wise Comparison
            </h2>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Current month vs previous month.
            </p>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-[#94A3B8]">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#45D6A5]" />
              Current
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#82AFFF]" />
              Previous
            </span>
          </div>
        </div>

        {comparisonData.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#94A3B8]">
            No category comparison data available.
          </div>
        ) : (
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={comparisonData}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                barGap={5}
              >
                <CartesianGrid
                  stroke="#30414C"
                  strokeDasharray="4 5"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  stroke="#94A3B8"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `₹${value}`}
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  stroke="#94A3B8"
                  tickLine={false}
                  axisLine={false}
                  width={105}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="current"
                  name="Current Month"
                  fill="#45D6A5"
                  radius={[0, 5, 5, 0]}
                  barSize={11}
                />
                <Bar
                  dataKey="previous"
                  name="Previous Month"
                  fill="#82AFFF"
                  radius={[0, 5, 5, 0]}
                  barSize={11}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* INSIGHTS + ALERTS */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

        {/* SPENDING INSIGHTS */}
        <div className="rounded-2xl border border-[#30414C] bg-gradient-to-br from-[#202F3A] to-[#182630] p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="rounded-xl bg-[#E5BD78]/10 p-2.5">
              <Lightbulb className="h-5 w-5 text-[#E5BD78]" />
            </span>
            <div>
              <h2 className="font-semibold">Spending Insights</h2>
              <p className="text-xs text-[#94A3B8]">
                A quick look at your spending habits.
              </p>
            </div>
          </div>

          {topCategory ? (
            <div className="rounded-xl border border-[#30414C] bg-[#101820]/50 p-4">
              <p className="text-sm text-[#94A3B8]">
                Your highest spending category is
              </p>
              <p className="mt-2 text-xl font-bold text-[#45D6A5]">
                {topCategory.category}
              </p>
              <p className="mt-1 text-sm text-[#CBD5E1]">
                You spent {formatCurrency(topCategory.currentMonth)} in this
                category during the current month.
              </p>
            </div>
          ) : (
            <p className="rounded-xl border border-[#30414C] bg-[#101820]/50 p-4 text-sm text-[#94A3B8]">
              Add expenses to see your spending insights.
            </p>
          )}

          <div className="mt-4 flex items-start gap-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#82AFFF]" />
            <p className="text-xs leading-5 text-[#94A3B8]">
              Track your categories regularly to understand your spending
              patterns and make better budget decisions.
            </p>
          </div>
        </div>

        {/* ALERTS */}
        <div className="rounded-2xl border border-[#30414C] bg-[#182630] p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="rounded-xl bg-[#F08080]/10 p-2.5">
              <AlertTriangle className="h-5 w-5 text-[#F08080]" />
            </span>
            <div>
              <h2 className="font-semibold">Spending Alerts</h2>
              <p className="text-xs text-[#94A3B8]">
                Categories with significant increases.
              </p>
            </div>
          </div>

          {analytics.alerts.length === 0 ? (
            <div className="rounded-xl border border-[#30414C] bg-[#202F3A] p-5">
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-[#45D6A5]/10 p-2">
                  <Activity className="h-5 w-5 text-[#45D6A5]" />
                </span>
                <div>
                  <p className="text-sm font-medium text-[#F1F5F9]">
                    No significant alerts
                  </p>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    No categories currently meet the alert threshold.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {analytics.alerts.map((alert) => (
                <div
                  key={alert.category}
                  className="rounded-xl border border-[#F08080]/20 bg-[#F08080]/[0.06] p-4"
                >
                  <div className="flex items-center gap-2">
                    <ArrowUpRight className="h-4 w-4 text-[#F08080]" />
                    <span className="text-sm font-semibold">
                      {alert.category}
                    </span>
                    <span className="ml-auto text-sm font-bold text-[#F08080]">
                      +{alert.percentageChange}%
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-[#CBD5E1]">
                    {alert.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FOOTER NOTE */}
      <div className="flex items-start gap-2 rounded-xl border border-[#30414C] bg-[#182630]/60 p-4">
        <ArrowDownRight className="mt-0.5 h-4 w-4 shrink-0 text-[#45D6A5]" />
        <p className="text-xs leading-5 text-[#94A3B8]">
          Analytics are calculated from your recorded expenses. Comparisons
          depend on the expense data available for each month.
        </p>
      </div>
    </div>
  );
}
