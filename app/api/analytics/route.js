
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

import { auth } from '@/auth';
import connectDB from '@/lib/db';
import Expense from '@/models/expense';

export async function GET() {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: 'Please login first' },
                { status: 401 }
            );
        }

        await connectDB();

        const userId = new mongoose.Types.ObjectId(session.user.id);

        // Current month according to Indian timezone
        const now = new Date();

        const indiaDate = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Kolkata',
            year: 'numeric',
            month: '2-digit',
        }).format(now);

        const [year, month] = indiaDate.split('-').map(Number);

        // Month boundaries in Indian timezone
        const nextMonthStart = new Date(
            Date.UTC(year, month, 1) - 330 * 60 * 1000
        );

        const previousMonthStart = new Date(
            Date.UTC(year, month - 2, 1) - 330 * 60 * 1000
        );

        const sixMonthStart = new Date(
            Date.UTC(year, month - 7, 1) - 330 * 60 * 1000
        );

        const currentMonthKey = `${year}-${String(month).padStart(2, '0')}`;

        const previousDate = new Date(Date.UTC(year, month - 2, 1));

        const previousMonthKey = `${previousDate.getUTCFullYear()}-${String(
            previousDate.getUTCMonth() + 1
        ).padStart(2, '0')}`;

        // Category-wise spending comparison
        const categoryData = await Expense.aggregate([
            {
                $match: {
                    userId,
                    date: {
                        $gte: previousMonthStart,
                        $lt: nextMonthStart,
                    },
                },
            },
            {
                $group: {
                    _id: {
                        category: '$category',
                        month: {
                            $dateToString: {
                                format: '%Y-%m',
                                date: '$date',
                                timezone: 'Asia/Kolkata',
                            },
                        },
                    },
                    totalAmount: { $sum: '$amount' },
                },
            },
        ]);

        const categoryMap = {};

        categoryData.forEach((item) => {
            const category = item._id.category;

            if (!categoryMap[category]) {
                categoryMap[category] = {
                    category,
                    currentMonth: 0,
                    previousMonth: 0,
                };
            }

            if (item._id.month === currentMonthKey) {
                categoryMap[category].currentMonth = item.totalAmount;
            }

            if (item._id.month === previousMonthKey) {
                categoryMap[category].previousMonth = item.totalAmount;
            }
        });

        const categoryBreakdown = Object.values(categoryMap).map((item) => {
            const difference = item.currentMonth - item.previousMonth;

            const percentageChange = item.previousMonth > 0
                ? Number(((difference / item.previousMonth) * 100).toFixed(2))
                : null;

            return {
                ...item,
                difference,
                percentageChange,
                trend: difference > 0
                    ? 'increased'
                    : difference < 0
                        ? 'decreased'
                        : 'unchanged',
            };
        });

        // Last 6 months spending aggregation
        const monthlyData = await Expense.aggregate([
            {
                $match: {
                    userId,
                    date: {
                        $gte: sixMonthStart,
                        $lt: nextMonthStart,
                    },
                },
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: '%Y-%m',
                            date: '$date',
                            timezone: 'Asia/Kolkata',
                        },
                    },
                    totalAmount: { $sum: '$amount' },
                },
            },
            {
                $sort: { _id: 1 },
            },
        ]);

        // Fill months with no expenses using zero
        const monthlySpending = [];

        for (let i = 5; i >= 0; i--) {
            const date = new Date(Date.UTC(year, month - 1 - i, 1));

            const monthKey = `${date.getUTCFullYear()}-${String(
                date.getUTCMonth() + 1
            ).padStart(2, '0')}`;

            const existingMonth = monthlyData.find(
                (item) => item._id === monthKey
            );

            monthlySpending.push({
                _id: monthKey,
                totalAmount: existingMonth?.totalAmount || 0,
            });
        }

        // Current and previous month totals
        const currentSpent = monthlyData.find(
            (item) => item._id === currentMonthKey
        )?.totalAmount || 0;

        const previousSpent = monthlyData.find(
            (item) => item._id === previousMonthKey
        )?.totalAmount || 0;

        const monthlyDifference = currentSpent - previousSpent;

        const monthlyPercentageChange = previousSpent > 0
            ? Number(((monthlyDifference / previousSpent) * 100).toFixed(2))
            : null;

        // Spending increase alerts
        const alerts = categoryBreakdown
            .filter(
                (item) =>
                    item.previousMonth > 0 &&
                    item.percentageChange >= 18
            )
            .map((item) => ({
                category: item.category,
                message: `${item.category} spending increased by ${item.percentageChange}% compared to last month.`,
                percentageChange: item.percentageChange,
            }));

        return NextResponse.json({
            success: true,
            analytics: {
                currentMonth: {
                    month: currentMonthKey,
                    totalSpent: currentSpent,
                },
                previousMonth: {
                    month: previousMonthKey,
                    totalSpent: previousSpent,
                },
                monthlyComparison: {
                    difference: monthlyDifference,
                    percentageChange: monthlyPercentageChange,
                    trend: monthlyDifference > 0
                        ? 'increased'
                        : monthlyDifference < 0
                            ? 'decreased'
                            : 'unchanged',
                },
                categoryBreakdown,
                monthlySpending,
                alerts,
            },
        });

    } catch (error) {
        console.error('Analytics API error:', error);

        return NextResponse.json(
            {
                success: false,
                message: 'Failed to fetch analytics',
            },
            { status: 500 }
        );
    }
}
