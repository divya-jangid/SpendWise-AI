
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

import { auth } from '@/auth';
import connectDB from '@/lib/db';

import User from '@/models/user';
import Budget from '@/models/budget';
import Expense from '@/models/expense';

import { generateBudgetAdvice } from '@/lib/gemini';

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

        // Get current month according to Indian timezone
        const now = new Date();

        const indiaDate = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Kolkata',
            year: 'numeric',
            month: '2-digit',
        }).format(now);

        const [year, month] = indiaDate.split('-').map(Number);

        const monthKey = `${year}-${String(month).padStart(2, '0')}`;

        // Indian timezone month boundaries
        const monthStart = new Date(
            Date.UTC(year, month - 1, 1) - 330 * 60 * 1000
        );

        const nextMonthStart = new Date(
            Date.UTC(year, month, 1) - 330 * 60 * 1000
        );

        // Fetch user and category budgets
        const [user, budgets] = await Promise.all([
            User.findById(userId).select('monthlyBudget currency').lean(),

            Budget.find({
                userId,
                month: monthKey,
            }).lean(),
        ]);

        if (!user) {
            return NextResponse.json(
                { success: false, message: 'User not found' },
                { status: 404 }
            );
        }

        // Calculate category-wise actual spending
        const spendingData = await Expense.aggregate([
            {
                $match: {
                    userId,
                    date: {
                        $gte: monthStart,
                        $lt: nextMonthStart,
                    },
                },
            },
            {
                $group: {
                    _id: '$category',
                    totalSpent: { $sum: '$amount' },
                },
            },
        ]);

        const spendingMap = {};

        spendingData.forEach((item) => {
            spendingMap[item._id] = item.totalSpent;
        });

        const totalSpent = spendingData.reduce(
            (total, item) => total + item.totalSpent,
            0
        );

        const monthlyBudget = user.monthlyBudget || 0;

        // Combine category budgets with actual expenses
        const categories = new Set([
            ...budgets.map((item) => item.category),
            ...spendingData.map((item) => item._id),
        ]);

        const categoryBreakdown = Array.from(categories).map((category) => {
            const budget = budgets.find(
                (item) => item.category === category
            );

            const budgetAmount = budget?.amount || 0;
            const spent = spendingMap[category] || 0;

            return {
                category,
                budgetAmount,
                spent,
                remaining: budgetAmount - spent,
                percentageUsed: budgetAmount > 0
                    ? Number(((spent / budgetAmount) * 100).toFixed(2))
                    : null,
            };
        });

        // Prepare actual financial data for Gemini
        const budgetData = {
            month: monthKey,
            currency: user.currency || 'INR',

            overallBudget: monthlyBudget,
            totalSpent,
            remainingBudget: monthlyBudget - totalSpent,

            categoryBreakdown,
        };

        // Generate AI saving suggestions
        const advice = await generateBudgetAdvice(budgetData);

        if (
            !advice ||
            typeof advice.summary !== 'string' ||
            !Array.isArray(advice.tips) ||
            advice.tips.length !== 3
        ) {
            throw new Error('Invalid AI budget advice response');
        }

        return NextResponse.json({
            success: true,
            message: 'AI budget advice generated successfully',
            budgetData,
            advice,
        });

    } catch (error) {
        console.error('AI Budget Advisor API Error:', error);

        return NextResponse.json(
            {
                success: false,
                message: 'Failed to generate AI budget advice',
            },
            { status: 500 }
        );
    }
}
