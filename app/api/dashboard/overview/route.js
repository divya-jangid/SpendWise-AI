
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { auth } from "@/auth";
import connectDB from "@/lib/db";
import User from "@/models/user";
import Expense from "@/models/expense";

export async function GET() {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: "Please login first" },
                { status: 401 }
            );
        }

        await connectDB();

        // Current month according to Indian time
        const now = new Date();

        const indiaDate = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
        }).format(now);

        const [year, month] = indiaDate.split("-").map(Number);

        // Current month starting date
        const startDate = new Date(
            Date.UTC(year, month - 1, 1) - 330 * 60 * 1000
        );

        // Next month starting date
        const nextMonth = new Date(
            Date.UTC(year, month, 1) - 330 * 60 * 1000
        );

        // Last 6 months starting date
        const sixMonthsStart = new Date(
            Date.UTC(year, month - 6, 1) - 330 * 60 * 1000
        );

        const userId = new mongoose.Types.ObjectId(session.user.id);

        // Fetch user's budget and currency
        const user = await User.findById(session.user.id)
            .select("monthlyBudget currency")
            .lean();

        if (!user) {
            return NextResponse.json(
                { success: false, message: "User not found" },
                { status: 404 }
            );
        }

        // Current month expense summary
        const [summary] = await Expense.aggregate([
            {
                $match: {
                    userId,
                    date: {
                        $gte: startDate,
                        $lt: nextMonth,
                    },
                },
            },
            {
                $group: {
                    _id: null,
                    monthlySpent: { $sum: "$amount" },
                    totalExpenses: { $sum: 1 },
                },
            },
        ]);

        // Category-wise spending
        const categoryBreakdown = await Expense.aggregate([
            {
                $match: {
                    userId,
                    date: {
                        $gte: startDate,
                        $lt: nextMonth,
                    },
                },
            },
            {
                $group: {
                    _id: "$category",
                    totalAmount: { $sum: "$amount" },
                },
            },
            {
                $sort: { totalAmount: -1 },
            },
        ]);

        // Last 6 months spending aggregation
        const monthlySpendingData = await Expense.aggregate([
            {
                $match: {
                    userId,
                    date: {
                        $gte: sixMonthsStart,
                        $lt: nextMonth,
                    },
                },
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m",
                            date: "$date",
                            timezone: "Asia/Kolkata",
                        },
                    },
                    totalAmount: { $sum: "$amount" },
                },
            },
            {
                $sort: { _id: 1 },
            },
        ]);

        // Fill months with zero spending
        const monthlySpending = [];

        for (let i = 5; i >= 0; i--) {
            const date = new Date(Date.UTC(year, month - 1 - i, 1));

            const monthKey = `${date.getUTCFullYear()}-${String(
                date.getUTCMonth() + 1
            ).padStart(2, "0")}`;

            const monthName = date.toLocaleString("en-IN", {
                month: "short",
                timeZone: "UTC",
            });

            const existingMonth = monthlySpendingData.find(
                (item) => item._id === monthKey
            );

            monthlySpending.push({
                month: monthName,
                monthKey,
                totalAmount: existingMonth?.totalAmount || 0,
            });
        }

        // Latest 5 transactions
        const recentTransactions = await Expense.find({
            userId,
        })
            .sort({ date: -1, _id: -1 })
            .limit(5)
            .select("title amount category paymentMethod date")
            .lean();

        const monthlyBudget = user.monthlyBudget || 0;
        const monthlySpent = summary?.monthlySpent || 0;

        return NextResponse.json({
            success: true,
            overview: {
                monthlyBudget,
                monthlySpent,
                remainingBudget: monthlyBudget - monthlySpent,
                totalExpenses: summary?.totalExpenses || 0,
                currency: user.currency || "INR",
                categoryBreakdown,
                monthlySpending,
                recentTransactions,
            },
        });

    } catch (error) {
        console.error("Dashboard overview error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch dashboard overview",
            },
            { status: 500 }
        );
    }
}


