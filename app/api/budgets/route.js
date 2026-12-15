
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import User from "@/models/user";
import Budget from "@/models/budget";
import Expense from "@/models/expense";

// GET: Fetch current month's category budgets with spending
export async function GET(request) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: "Please login first" },
                { status: 401 }
            );
        }

        await connectDB();

        const { searchParams } = new URL(request.url);

        const month =
            searchParams.get("month") ||
            new Intl.DateTimeFormat("en-CA", {
                timeZone: "Asia/Kolkata",
                year: "numeric",
                month: "2-digit"
            }).format(new Date()).slice(0, 7);

        if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
            return NextResponse.json(
                { success: false, message: "Invalid month format" },
                { status: 400 }
            );
        }

        const [user, budgets] = await Promise.all([
            User.findById(session.user.id).select("monthlyBudget currency"),
            Budget.find({
                userId: session.user.id,
                month
            }).sort({ category: 1 }).lean()
        ]);

        if (!user) {
            return NextResponse.json(
                { success: false, message: "User not found" },
                { status: 404 }
            );
        }

        const [year, monthNumber] = month.split("-").map(Number);

        const startDate = new Date(
            Date.UTC(year, monthNumber - 1, 1, -5, -30)
        );

        const endDate = new Date(
            Date.UTC(year, monthNumber, 1, -5, -30)
        );

        const spending = await Expense.aggregate([
            {
                $match: {
                    userId: user._id,
                    date: {
                        $gte: startDate,
                        $lt: endDate
                    }
                }
            },
            {
                $group: {
                    _id: "$category",
                    spentAmount: { $sum: "$amount" }
                }
            }
        ]);

        const spendingMap = new Map(
            spending.map((item) => [item._id, item.spentAmount])
        );

        const totalSpent = spending.reduce(
          (total, item) => total + item.spentAmount,
       0
     );

        const budgetList = budgets.map((budget) => {
            const spentAmount = spendingMap.get(budget.category) || 0;

            return {
                ...budget,
                spentAmount,
                remainingAmount: budget.amount - spentAmount,
                percentage: (spentAmount / budget.amount) * 100
            };
        });
        
return NextResponse.json({
    success: true,
    monthlyBudget: user.monthlyBudget,
    totalSpent,
    currency: user.currency,
    month,
    budgets: budgetList
});

    } catch (error) {
        console.error("Get budgets error:", error);

        return NextResponse.json(
            { success: false, message: "Unable to fetch budgets" },
            { status: 500 }
        );
    }
}


// POST: Create a category budget
export async function POST(request) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: "Please login first" },
                { status: 401 }
            );
        }

        await connectDB();

        const body = await request.json();

        const { category, amount, month } = body;

        const validCategories = [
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
            "Other"
        ];

        if (!category || !validCategories.includes(category)) {
            return NextResponse.json(
                { success: false, message: "Please select a valid category" },
                { status: 400 }
            );
        }

        const budgetAmount = Number(amount);

        if (!Number.isFinite(budgetAmount) || budgetAmount < 1) {
            return NextResponse.json(
                { success: false, message: "Budget amount must be at least 1" },
                { status: 400 }
            );
        }

        if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
            return NextResponse.json(
                { success: false, message: "Please provide a valid month (YYYY-MM)" },
                { status: 400 }
            );
        }

        const user = await User.findById(session.user.id).select("monthlyBudget");

        if (!user) {
            return NextResponse.json(
                { success: false, message: "User not found" },
                { status: 404 }
            );
        }

        const existingBudget = await Budget.findOne({
            userId: session.user.id,
            category,
            month
        });

        if (existingBudget) {
            return NextResponse.json(
                { success: false, message: "Budget already exists for this category and month" },
                { status: 409 }
            );
        }

        const existingBudgetsTotal = await Budget.aggregate([
            {
                $match: {
                    userId: user._id,
                    month
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$amount" }
                }
            }
        ]);

        const currentTotal = existingBudgetsTotal[0]?.total || 0;
        const newTotal = currentTotal + budgetAmount;

        if (newTotal > user.monthlyBudget) {
            return NextResponse.json(
                {
                    success: false,
                    message: `Category budgets total cannot exceed your monthly budget of ${user.monthlyBudget}`
                },
                { status: 400 }
            );
        }

        const budget = await Budget.create({
            userId: user._id,
            category,
            amount: budgetAmount,
            month
        });

        return NextResponse.json(
            {
                success: true,
                message: "Category budget created successfully",
                budget
            },
            { status: 201 }
        );

    } catch (error) {
        if (error.code === 11000) {
            return NextResponse.json(
                { success: false, message: "Budget already exists for this category and month" },
                { status: 409 }
            );
        }

        console.error("Create budget error:", error);

        return NextResponse.json(
            { success: false, message: "Unable to create budget" },
            { status: 500 }
        );
    }
}
