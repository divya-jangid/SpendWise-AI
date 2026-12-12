
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import api from "@/api/api";
import { toast } from "sonner";
import {
  Repeat,
  Plus,
  Pencil,
  Trash2,
  CalendarDays,
  TrendingUp,
  Clock,
  CheckCircle2,
  Loader2,
  RefreshCw,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type RecurringExpense = {
  _id: string;
  title: string;
  amount: number;
  category: string;
  frequency: "Weekly" | "Monthly" | "Yearly";
  paymentType: "Manual" | "Auto-debit";
  amountType: "Fixed" | "Variable";
  startDate: string;
  nextPaymentDate: string;
  endDate?: string | null;
  status: "Active" | "Paused" | "Cancelled";
};

type RecurringPayment = {
  _id: string;
  dueDate: string;
  amount: number;
  penalty?: number;
  status: "Pending" | "Paid" | "Failed";
  paidDate?: string | null;
  expenseId?: string | null;
  recurringExpenseId:
  | {
    _id: string;
    title: string;
    category: string;
    frequency: string;
    status: "Active" | "Paused" | "Cancelled";
  }
  | string
  | null;
};

type FormData = {
  title: string;
  amount: string;
  category: string;
  frequency: "Weekly" | "Monthly" | "Yearly";
  paymentType: "Manual" | "Auto-debit";
  amountType: "Fixed" | "Variable";
  startDate: string;
  nextPaymentDate: string;
  endDate: string;
  status: "Active" | "Paused" | "Cancelled";
};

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

const initialForm: FormData = {
  title: "",
  amount: "",
  category: "Bills",
  frequency: "Monthly",
  paymentType: "Manual",
  amountType: "Fixed",
  startDate: "",
  nextPaymentDate: "",
  endDate: "",
  status: "Active",
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount || 0);

const formatDate = (date?: string | null) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
};

const getDateInputValue = (date?: string | null) => {
  if (!date) return "";
  return new Date(date).toISOString().slice(0, 10);
};

const getISTDateKey = (date?: string | null) => {
  if (!date) return "";

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(date));
};

const getPaymentDisplayStatus = (
  payment: RecurringPayment
): "Overdue" | "Due Today" | "Upcoming" => {
  const dueDate = getISTDateKey(payment.dueDate);
  const today = getISTDateKey(new Date().toISOString());

  if (dueDate < today) return "Overdue";
  if (dueDate === today) return "Due Today";

  return "Upcoming";
};

const getMonthlyAmount = (item: RecurringExpense) => {
  if (item.frequency === "Weekly") return (item.amount * 52) / 12;
  if (item.frequency === "Yearly") return item.amount / 12;
  return item.amount;
};

const getPaymentTitle = (payment: RecurringPayment) => {
  if (
    payment.recurringExpenseId &&
    typeof payment.recurringExpenseId === "object"
  ) {
    return payment.recurringExpenseId.title;
  }

  return "Recurring payment";
};

const statusStyle: Record<string, string> = {
  Active: "bg-[#45D6A5]/10 text-[#65E0B5] border-[#45D6A5]/20",
  Paused: "bg-[#E5BD78]/10 text-[#E5BD78] border-[#E5BD78]/20",
  Cancelled: "bg-[#94A3B8]/10 text-[#94A3B8] border-[#94A3B8]/20",
  Pending: "bg-[#E5BD78]/10 text-[#E5BD78] border-[#E5BD78]/20",
  Paid: "bg-[#45D6A5]/10 text-[#65E0B5] border-[#45D6A5]/20",
  Failed: "bg-[#F08080]/10 text-[#F08080] border-[#F08080]/20",
  Upcoming: "bg-[#82AFFF]/10 text-[#82AFFF] border-[#82AFFF]/20",
  "Due Today": "bg-[#E5BD78]/10 text-[#E5BD78] border-[#E5BD78]/20",
  Overdue: "bg-[#F08080]/10 text-[#F08080] border-[#F08080]/20",
};

export default function RecurringExpensesPage() {
  const [recurringExpenses, setRecurringExpenses] = useState<
    RecurringExpense[]
  >([]);
  const [payments, setPayments] = useState<RecurringPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] =
    useState<RecurringExpense | null>(null);
  const [formData, setFormData] = useState<FormData>(initialForm);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [payingPayment, setPayingPayment] =
    useState<RecurringPayment | null>(null);
  const [actualAmount, setActualAmount] = useState("");
  const [penaltyAmount, setPenaltyAmount] = useState("0");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      const [expenseResponse, paymentResponse] = await Promise.all([
        api.get("/recurring-expenses"),
        api.get("/recurring-payments"),
      ]);

      setRecurringExpenses(
        expenseResponse.data.recurringExpenses || []
      );

      setPayments(paymentResponse.data.payments || []);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
        "Unable to load recurring expenses"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const activeExpenses = useMemo(
    () => recurringExpenses.filter((item) => item.status === "Active"),
    [recurringExpenses]
  );

  const pendingPayments = useMemo(
    () =>
      payments
        .filter((item) => item.status === "Pending")
        .sort(
          (a, b) =>
            new Date(a.dueDate).getTime() -
            new Date(b.dueDate).getTime()
        ),
    [payments]
  );

  const paidPayments = useMemo(
    () =>
      payments
        .filter((item) => item.status !== "Pending")
        .sort(
          (a, b) =>
            new Date(b.dueDate).getTime() -
            new Date(a.dueDate).getTime()
        ),
    [payments]
  );

  const monthlyTotal = useMemo(
    () =>
      activeExpenses.reduce(
        (total, item) => total + getMonthlyAmount(item),
        0
      ),
    [activeExpenses]
  );

  const openAddForm = () => {
    setSelectedExpense(null);
    setFormData({
      ...initialForm,
      startDate: new Date().toISOString().slice(0, 10),
      nextPaymentDate: new Date().toISOString().slice(0, 10),
    });
    setFormOpen(true);
  };

  const openEditForm = (item: RecurringExpense) => {
    setSelectedExpense(item);

    setFormData({
      title: item.title,
      amount: String(item.amount),
      category: item.category,
      frequency: item.frequency,
      paymentType: item.paymentType,
      amountType: item.amountType,
      startDate: getDateInputValue(item.startDate),
      nextPaymentDate: getDateInputValue(item.nextPaymentDate),
      endDate: getDateInputValue(item.endDate),
      status: item.status,
    });

    setFormOpen(true);
  };

  const handleFormChange = (
    field: keyof FormData,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const amount = Number(formData.amount);

    if (!formData.title.trim()) {
      toast.error("Please enter an expense title");
      return;
    }

    if (!Number.isFinite(amount) || amount < 1) {
      toast.error("Please enter a valid amount");
      return;
    }

    if (!formData.startDate || !formData.nextPaymentDate) {
      toast.error("Please select start date and next payment date");
      return;
    }

    if (
      formData.endDate &&
      new Date(formData.endDate) < new Date(formData.startDate)
    ) {
      toast.error("End date cannot be before start date");
      return;
    }

    const payload = {
      title: formData.title.trim(),
      amount,
      category: formData.category,
      frequency: formData.frequency,
      paymentType: formData.paymentType,
      amountType: formData.amountType,
      startDate: formData.startDate,
      nextPaymentDate: formData.nextPaymentDate,
      endDate: formData.endDate || null,
      ...(selectedExpense ? { status: formData.status } : {}),
    };

    try {
      setSaving(true);

      if (selectedExpense) {
        await api.put(
          `/recurring-expenses/${selectedExpense._id}`,
          payload
        );
        toast.success("Recurring expense updated");
      } else {
        await api.post("/recurring-expenses", payload);
        toast.success("Recurring expense created");
      }

      setFormOpen(false);
      setSelectedExpense(null);
      setFormData(initialForm);
      await fetchData();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
        "Unable to save recurring expense"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      setDeleting(true);

      await api.delete(`/recurring-expenses/${deleteId}`);

      toast.success("Recurring expense deleted");
      setDeleteId(null);
      await fetchData();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
        "Unable to delete recurring expense"
      );
    } finally {
      setDeleting(false);
    }
  };

  const getPaymentAmountType = (payment: RecurringPayment) => {
    const recurringId =
      typeof payment.recurringExpenseId === "object"
        ? payment.recurringExpenseId?._id
        : payment.recurringExpenseId;

    return recurringExpenses.find(
      (item) => item._id === recurringId
    )?.amountType;
  };

  const handleMarkPaid = async () => {
    if (!payingPayment) return;

    const isVariable =
      getPaymentAmountType(payingPayment) === "Variable";

    const amount = Number(actualAmount);
    const penalty = Number(penaltyAmount);

    if (
      isVariable &&
      (!actualAmount || !Number.isFinite(amount) || amount < 1)
    ) {
      toast.error("Please enter the actual payment amount");
      return;
    }

    if (
      penaltyAmount.trim() === "" ||
      !Number.isFinite(penalty) ||
      penalty < 0
    ) {
      toast.error("Please enter a valid penalty amount");
      return;
    }

    try {
      setSaving(true);

      await api.patch(
        `/recurring-payments/${payingPayment._id}`,
        {
          ...(isVariable ? { amount } : {}),
          penalty,
        }
      );

      toast.success("Payment marked as paid");
      setPayingPayment(null);
      setActualAmount("");
      setPenaltyAmount("0");

      await fetchData();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
        "Unable to update payment"
      );
    } finally {
      setSaving(false);
    }
  };

  const getPayableAmount = (payment: RecurringPayment) => {
    if (getPaymentAmountType(payment) === "Variable") {
      return Number(actualAmount) || 0;
    }

    return payment.amount;
  };

  const overdueCount = pendingPayments.filter(
    (payment) => getPaymentDisplayStatus(payment) === "Overdue"
  ).length;

  const closePaymentDialog = () => {
    setPayingPayment(null);
    setActualAmount("");
    setPenaltyAmount("0");
  };

  // Get schedule status for a payment
  
const getPaymentScheduleStatus = (payment: RecurringPayment) => {
  const recurringId =
    typeof payment.recurringExpenseId === "object" &&
    payment.recurringExpenseId !== null
      ? payment.recurringExpenseId._id
      : payment.recurringExpenseId;

  const latestSchedule = recurringExpenses.find(
    (item) => item._id === recurringId
  );

  if (latestSchedule?.status) {
    return latestSchedule.status;
  }

  if (
    typeof payment.recurringExpenseId === "object" &&
    payment.recurringExpenseId !== null
  ) {
    return payment.recurringExpenseId.status;
  }

  return undefined;
};


  return (
    <div className="min-h-screen bg-[#101820] px-4 py-7 text-[#F1F5F9] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-[#45D6A5]">
              <Repeat size={17} />
              <span className="font-medium">Payment Management</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-3xl">
              Recurring Expenses
            </h1>

            <p className="mt-2 text-sm text-[#94A3B8]">
              Manage your regular payments and keep track of upcoming bills.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#30414C] bg-[#202F3A] px-4 py-3 text-sm font-medium text-[#CBD5E1] transition hover:bg-[#293C48] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={openAddForm}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#45D6A5] px-4 py-3 text-sm font-semibold text-[#10231D] shadow-lg shadow-[#45D6A5]/10 transition hover:bg-[#5DE2B5]"
            >
              <Plus size={18} />
              Add Recurring
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total Recurring"
            value={recurringExpenses.length.toString()}
            subtitle="All recurring schedules"
            icon={<Repeat size={20} />}
            iconColor="text-[#45D6A5]"
            iconBg="bg-[#45D6A5]/10"
          />

          <SummaryCard
            title="Active Payments"
            value={activeExpenses.length.toString()}
            subtitle="Currently active schedules"
            icon={<CheckCircle2 size={20} />}
            iconColor="text-[#82AFFF]"
            iconBg="bg-[#82AFFF]/10"
          />

          <SummaryCard
            title="Pending Payments"
            value={pendingPayments.length.toString()}
            subtitle={`${overdueCount} overdue · Upcoming and due today`}
            icon={<Clock size={20} />}
            iconColor="text-[#E5BD78]"
            iconBg="bg-[#E5BD78]/10"
          />

          <SummaryCard
            title="Monthly Estimate"
            value={formatCurrency(monthlyTotal)}
            subtitle="Based on active schedules"
            icon={<TrendingUp size={20} />}
            iconColor="text-[#82AFFF]"
            iconBg="bg-[#82AFFF]/10"
          />
        </div>

        {/* Recurring Expenses */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[#F1F5F9]">
                Your Recurring Schedules
              </h2>
              <p className="mt-1 text-sm text-[#82949F]">
                All your regular expenses in one place.
              </p>
            </div>

            <span className="rounded-lg border border-[#30414C] bg-[#202F3A] px-3 py-1.5 text-xs font-medium text-[#94A3B8]">
              {recurringExpenses.length} records
            </span>
          </div>

          {loading ? (
            <LoadingState />
          ) : recurringExpenses.length === 0 ? (
            <EmptyState
              title="No recurring expenses yet"
              description="Add your subscriptions, rent, bills or other regular payments."
              buttonText="Add your first recurring expense"
              onClick={openAddForm}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {recurringExpenses.map((item) => (
                <div
                  key={item._id}
                  className="rounded-2xl border border-[#30414C] bg-[#182630] p-5 transition hover:border-[#45D6A5]/30"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#45D6A5]/10 text-[#45D6A5]">
                        <Repeat size={22} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-[#F1F5F9]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#94A3B8]">
                          {item.category} · {item.frequency}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusStyle[item.status]
                        }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="my-5 flex items-end justify-between border-b border-[#30414C] pb-4">
                    <div>
                      <p className="text-xs text-[#82949F]">
                        {item.amountType === "Variable"
                          ? "Expected amount"
                          : "Amount"}
                      </p>
                      <p className="mt-1 text-2xl font-bold text-[#F1F5F9]">
                        {formatCurrency(item.amount)}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-[#82949F]">
                        Next payment
                      </p>
                      <p className="mt-1 flex items-center justify-end gap-1.5 text-sm font-medium text-[#E5BD78]">
                        <CalendarDays size={14} />
                        {formatDate(item.nextPaymentDate)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg bg-[#202F3A] p-3">
                      <p className="text-[#82949F]">Payment type</p>
                      <p className="mt-1 font-semibold text-[#DCE5EB]">
                        {item.paymentType}
                      </p>
                    </div>

                    <div className="rounded-lg bg-[#202F3A] p-3">
                      <p className="text-[#82949F]">Amount type</p>
                      <p className="mt-1 font-semibold text-[#DCE5EB]">
                        {item.amountType}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="text-[11px] text-[#71838E]">
                      Started {formatDate(item.startDate)}
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditForm(item)}
                        className="flex items-center gap-1.5 rounded-lg border border-[#30414C] px-3 py-2 text-xs font-medium text-[#B8C6CE] transition hover:border-[#82AFFF]/40 hover:bg-[#82AFFF]/10 hover:text-[#82AFFF]"
                      >
                        <Pencil size={13} />
                        Edit
                      </button>

                      <button
                        onClick={() => setDeleteId(item._id)}
                        className="flex items-center gap-1.5 rounded-lg border border-[#30414C] px-3 py-2 text-xs font-medium text-[#F08080] transition hover:border-[#F08080]/30 hover:bg-[#F08080]/10"
                      >
                        <Trash2 size={13} />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Pending Payments */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-[#F1F5F9]">
              Pending Payments
            </h2>
            <p className="mt-1 text-sm text-[#82949F]">
              Track upcoming, due today and overdue payments. Confirm here when payment is completed.
            </p>
          </div>

          {loading ? (
            <LoadingState />
          ) : pendingPayments.length === 0 ? (
            <div className="rounded-2xl border border-[#30414C] bg-[#182630] px-5 py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#45D6A5]/10 text-[#45D6A5]">
                <CheckCircle2 size={23} />
              </div>
              <p className="mt-3 font-medium text-[#E2E8F0]">
                No pending payments
              </p>
              <p className="mt-1 text-sm text-[#82949F]">
                Your upcoming payments will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[#30414C] bg-[#182630]">
              <div className="divide-y divide-[#30414C]">
                {pendingPayments.map((payment) => {
                  const displayStatus =
                    getPaymentDisplayStatus(payment);

                  const scheduleStatus =
                    getPaymentScheduleStatus(payment);

                  const isPaused = scheduleStatus === "Paused";

                  return (
                    <div
                      key={payment._id}
                      className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${displayStatus === "Overdue"
                              ? "bg-[#F08080]/10 text-[#F08080]"
                              : displayStatus === "Due Today"
                                ? "bg-[#E5BD78]/10 text-[#E5BD78]"
                                : "bg-[#82AFFF]/10 text-[#82AFFF]"
                            }`}
                        >
                          <CalendarDays size={20} />
                        </div>

                        <div>
                          <p className="font-semibold text-[#F1F5F9]">
                            {getPaymentTitle(payment)}
                          </p>
                          <p className="mt-1 text-xs text-[#94A3B8]">
                            Due {formatDate(payment.dueDate)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="text-left sm:text-right">
                          <p className="font-semibold text-[#F1F5F9]">
                            {formatCurrency(payment.amount)}
                          </p>

                          <div className="mt-1 flex flex-wrap gap-1.5 sm:justify-end">
                            <span
                              className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusStyle[displayStatus]
                                }`}
                            >
                              {displayStatus}
                            </span>

                            {(isPaused || scheduleStatus === "Cancelled") && (
                              <span
                                className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${isPaused
                                    ? "border-[#E5BD78]/20 bg-[#E5BD78]/10 text-[#E5BD78]"
                                    : "border-[#94A3B8]/20 bg-[#94A3B8]/10 text-[#94A3B8]"
                                  }`}
                              >
                                {isPaused ? "Schedule Paused" : "Schedule Cancelled"}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setPayingPayment(payment);
                            setActualAmount(String(payment.amount));
                            setPenaltyAmount("0");
                          }}
                          className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#45D6A5] px-3 py-2.5 text-xs font-semibold text-[#10231D] transition hover:bg-[#5DE2B5]"
                        >
                          <CheckCircle2 size={14} />
                          Mark as Paid
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Payment History */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-[#F1F5F9]">
              Payment History
            </h2>
            <p className="mt-1 text-sm text-[#82949F]">
              Previously processed recurring payments.
            </p>
          </div>

          {loading ? (
            <LoadingState />
          ) : paidPayments.length === 0 ? (
            <div className="rounded-2xl border border-[#30414C] bg-[#182630] px-5 py-8 text-center text-sm text-[#82949F]">
              No payment history available yet.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#30414C] bg-[#182630]">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="border-b border-[#30414C] bg-[#202F3A] text-xs uppercase tracking-wide text-[#82949F]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Payment</th>
                    <th className="px-5 py-4 font-semibold">Due date</th>
                    <th className="px-5 py-4 font-semibold">Paid date</th>
                    <th className="px-5 py-4 font-semibold">Bill Amount</th>
                    <th className="px-5 py-4 font-semibold">Penalty</th>
                    <th className="px-5 py-4 font-semibold">Total Paid</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#30414C]">
                  {paidPayments.map((payment) => (
                    <tr
                      key={payment._id}
                      className="transition hover:bg-[#202F3A]/60"
                    >
                      <td className="px-5 py-4 font-medium text-[#E2E8F0]">
                        {getPaymentTitle(payment)}
                      </td>

                      <td className="px-5 py-4 text-[#A7B5BE]">
                        {formatDate(payment.dueDate)}
                      </td>

                      <td className="px-5 py-4 text-[#A7B5BE]">
                        {formatDate(payment.paidDate)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-[#F1F5F9]">
                        {formatCurrency(payment.amount)}
                      </td>

                      <td className="px-5 py-4 text-[#E5BD78]">
                        {formatCurrency(payment.penalty || 0)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-[#45D6A5]">
                        {formatCurrency(
                          payment.amount + (payment.penalty || 0)
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusStyle[payment.status]
                            }`}
                        >
                          {payment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-[#30414C] bg-[#182630] text-[#F1F5F9] sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#F1F5F9]">
              {selectedExpense
                ? "Edit Recurring Expense"
                : "Add Recurring Expense"}
            </DialogTitle>

            <DialogDescription className="text-[#94A3B8]">
              Set up a regular payment schedule for your expenses.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-5 pt-2">
            <div>
              <FormLabel>Expense title</FormLabel>
              <input
                type="text"
                value={formData.title}
                onChange={(e) =>
                  handleFormChange("title", e.target.value)
                }
                placeholder="e.g. Netflix, Rent, Electricity"
                className="form-input-dark"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <FormLabel>Amount (₹)</FormLabel>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) =>
                    handleFormChange("amount", e.target.value)
                  }
                  placeholder="Enter amount"
                  className="form-input-dark"
                  required
                />
              </div>

              <div>
                <FormLabel>Category</FormLabel>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    handleFormChange("category", e.target.value)
                  }
                  className="form-input-dark"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <FormLabel>Frequency</FormLabel>
                <select
                  value={formData.frequency}
                  onChange={(e) =>
                    handleFormChange("frequency", e.target.value)
                  }
                  className="form-input-dark"
                >
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Yearly">Yearly</option>
                </select>
              </div>

              <div>
                <FormLabel>Amount type</FormLabel>
                <select
                  value={formData.amountType}
                  onChange={(e) =>
                    handleFormChange("amountType", e.target.value)
                  }
                  className="form-input-dark"
                >
                  <option value="Fixed">Fixed</option>
                  <option value="Variable">Variable</option>
                </select>
              </div>

              <div>
                <FormLabel>Payment type</FormLabel>
                <select
                  value={formData.paymentType}
                  onChange={(e) =>
                    handleFormChange("paymentType", e.target.value)
                  }
                  className="form-input-dark"
                >
                  <option value="Manual">Manual</option>
                  <option value="Auto-debit">Auto-debit</option>
                </select>
              </div>

              {selectedExpense && (
                <div>
                  <FormLabel>Schedule status</FormLabel>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      handleFormChange("status", e.target.value)
                    }
                    className="form-input-dark"
                  >
                    <option value="Active">Active</option>
                    <option value="Paused">Paused</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              )}

              <div>
                <FormLabel>Start date</FormLabel>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) =>
                    handleFormChange("startDate", e.target.value)
                  }
                  className="form-input-dark"
                  required
                />
              </div>

              <div>
                <FormLabel>Next payment date</FormLabel>
                <input
                  type="date"
                  value={formData.nextPaymentDate}
                  onChange={(e) =>
                    handleFormChange("nextPaymentDate", e.target.value)
                  }
                  className="form-input-dark"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <FormLabel>End date (optional)</FormLabel>
                <input
                  type="date"
                  value={formData.endDate}
                  min={formData.startDate || undefined}
                  onChange={(e) =>
                    handleFormChange("endDate", e.target.value)
                  }
                  className="form-input-dark"
                />
                <p className="mt-1.5 text-[11px] text-[#82949F]">
                  Leave empty if this recurring schedule has no planned end date.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-[#30414C] pt-4">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-xl border border-[#30414C] px-4 py-2.5 text-sm font-medium text-[#CBD5E1] transition hover:bg-[#263844]"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-[#45D6A5] px-5 py-2.5 text-sm font-semibold text-[#10231D] transition hover:bg-[#5DE2B5] disabled:opacity-60"
              >
                {saving && <Loader2 size={16} className="animate-spin" />}
                {selectedExpense ? "Save Changes" : "Create Recurring"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
      >
        <AlertDialogContent className="border-[#30414C] bg-[#182630] text-[#F1F5F9]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#F1F5F9]">
              Delete recurring expense?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[#94A3B8]">
              This will delete the recurring schedule. Existing payment and expense
              records are not automatically deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel className="border-[#30414C] bg-[#202F3A] text-[#CBD5E1] hover:bg-[#293C48] hover:text-white">
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-[#E36F75] text-white hover:bg-[#CF5D64]"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Mark as Paid Dialog */}
      <Dialog
        open={!!payingPayment}
        onOpenChange={(open) => {
          if (!open) {
            closePaymentDialog();
          }
        }}
      >
        <DialogContent className="border-[#30414C] bg-[#182630] text-[#F1F5F9] sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="text-xl text-[#F1F5F9]">
              Confirm Payment
            </DialogTitle>
            <DialogDescription className="text-[#94A3B8]">
              Confirm that this recurring payment has been completed.
            </DialogDescription>
          </DialogHeader>

          {payingPayment && (
            <div className="space-y-4 pt-2">
              <div className="rounded-xl border border-[#30414C] bg-[#202F3A] p-4">
                <p className="text-sm font-semibold text-[#F1F5F9]">
                  {getPaymentTitle(payingPayment)}
                </p>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  Due {formatDate(payingPayment.dueDate)}
                </p>
                <p className="mt-3 text-2xl font-bold text-[#45D6A5]">
                  {formatCurrency(getPayableAmount(payingPayment))}
                </p>
                <p className="mt-1 text-xs text-[#82949F]">
                  Bill amount
                </p>
              </div>

              {getPaymentAmountType(payingPayment) === "Variable" && (
                <div>
                  <FormLabel>Actual amount paid (₹)</FormLabel>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    value={actualAmount}
                    onChange={(e) => setActualAmount(e.target.value)}
                    className="form-input-dark"
                    placeholder="Enter actual amount"
                  />
                  <p className="mt-1.5 text-xs text-[#82949F]">
                    Enter the amount that was actually paid this time.
                  </p>
                </div>
              )}

              <div>
                <FormLabel>Penalty / Late Fee (₹)</FormLabel>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={penaltyAmount}
                  onChange={(e) => setPenaltyAmount(e.target.value)}
                  className="form-input-dark"
                  placeholder="Enter penalty if any"
                />
                <p className="mt-1.5 text-xs text-[#82949F]">
                  Enter any late fee charged by the bill provider. Keep 0 if there is no penalty.
                </p>
              </div>

              <div className="rounded-xl border border-[#30414C] bg-[#202F3A] p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-[#94A3B8]">Bill amount</span>
                  <span className="text-[#DCE5EB]">
                    {formatCurrency(getPayableAmount(payingPayment))}
                  </span>
                </div>

                <div className="mt-2 flex justify-between text-sm">
                  <span className="text-[#94A3B8]">Penalty</span>
                  <span className="text-[#E5BD78]">
                    {formatCurrency(Number(penaltyAmount) || 0)}
                  </span>
                </div>

                <div className="mt-3 flex justify-between border-t border-[#30414C] pt-3">
                  <span className="text-sm font-semibold text-[#CBD5E1]">
                    Total Paid
                  </span>
                  <span className="text-lg font-bold text-[#45D6A5]">
                    {formatCurrency(
                      getPayableAmount(payingPayment) +
                      (Number(penaltyAmount) || 0)
                    )}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closePaymentDialog}
                  className="rounded-xl border border-[#30414C] px-4 py-2.5 text-sm text-[#CBD5E1] hover:bg-[#263844]"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleMarkPaid}
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-[#45D6A5] px-4 py-2.5 text-sm font-semibold text-[#10231D] hover:bg-[#5DE2B5] disabled:opacity-60"
                >
                  {saving && <Loader2 size={15} className="animate-spin" />}
                  Confirm Paid
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <style jsx global>{`
        .form-input-dark {
          width: 100%;
          margin-top: 7px;
          border: 1px solid #30414c;
          border-radius: 10px;
          background: #202f3a;
          padding: 11px 12px;
          color: #f1f5f9;
          font-size: 13px;
          outline: none;
          transition: border-color 0.2s;
        }

        .form-input-dark:focus {
          border-color: #45d6a5;
          box-shadow: 0 0 0 2px rgba(69, 214, 165, 0.08);
        }

        .form-input-dark::placeholder {
          color: #71838e;
        }

        .form-input-dark option {
          background: #202f3a;
          color: #f1f5f9;
        }

        .form-input-dark::-webkit-calendar-picker-indicator {
          filter: invert(0.8);
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}

function FormLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="text-xs font-semibold text-[#B8C6CE]">
      {children}
    </label>
  );
}

function SummaryCard({
  title,
  value,
  subtitle,
  icon,
  iconColor,
  iconBg,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  iconColor: string;
  iconBg: string;
}) {
  return (
    <div className="rounded-2xl border border-[#30414C] bg-[#182630] p-5 transition hover:border-[#45D6A5]/25">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[#94A3B8]">{title}</p>
          <p className="mt-3 text-2xl font-bold tracking-tight text-[#F1F5F9]">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}
        >
          {icon}
        </div>
      </div>

      <p className="mt-3 text-xs text-[#71838E]">{subtitle}</p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center rounded-2xl border border-[#30414C] bg-[#182630] py-12">
      <Loader2 size={24} className="animate-spin text-[#45D6A5]" />
      <span className="ml-3 text-sm text-[#94A3B8]">Loading...</span>
    </div>
  );
}

function EmptyState({
  title,
  description,
  buttonText,
  onClick,
}: {
  title: string;
  description: string;
  buttonText: string;
  onClick: () => void;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[#3A4D58] bg-[#182630] px-5 py-12 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#45D6A5]/10 text-[#45D6A5]">
        <Repeat size={25} />
      </div>

      <h3 className="mt-4 font-semibold text-[#E2E8F0]">{title}</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm text-[#82949F]">
        {description}
      </p>

      <button
        onClick={onClick}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#45D6A5] px-4 py-2.5 text-sm font-semibold text-[#10231D] transition hover:bg-[#5DE2B5]"
      >
        <Plus size={16} />
        {buttonText}
      </button>
    </div>
  );
}
