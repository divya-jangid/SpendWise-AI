
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import Expense from "@/models/expense";

// GET: Fetch logged-in user's expenses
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

        const page = Math.max(1, Number(searchParams.get("page")) || 1);
        const limit = Math.min(
            100,
            Math.max(1, Number(searchParams.get("limit")) || 10)
        );

        const search = searchParams.get("search")?.trim() || "";
        const category = searchParams.get("category") || "";
        const paymentMethod = searchParams.get("paymentMethod") || "";

        const filter = {
            userId: session.user.id,
        };

        if (search) {
            filter.title = { $regex: search, $options: "i" };
        }

        if (category) {
            filter.category = category;
        }

        if (paymentMethod) {
            filter.paymentMethod = paymentMethod;
        }

        const skip = (page - 1) * limit;

        const [expenses, totalExpenses] = await Promise.all([
            Expense.find(filter)
                .sort({ date: -1, _id: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            Expense.countDocuments(filter),
        ]);

        return NextResponse.json({
            success: true,
            expenses,
            pagination: {
                currentPage: page,
                limit,
                totalExpenses,
                totalPages: Math.ceil(totalExpenses / limit),
            },
        });
    } catch (error) {
        console.error("Fetch expenses error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch expenses" },
            { status: 500 }
        );
    }
}


// POST: Add a new expense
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

        const {
            title,
            amount,
            category,
            paymentMethod,
            date,
            notes,
            isAiScanned
        } = body;

        if (
            !title?.trim() ||
            amount === undefined ||
            amount === null ||
            amount === "" ||
            !category
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Title, amount and category are required",
                },
                { status: 400 }
            );
        }

        const parsedAmount = Number(amount);

        if (!Number.isFinite(parsedAmount) || parsedAmount < 1) {
            return NextResponse.json(
                { success: false, message: "Please enter a valid amount" },
                { status: 400 }
            );
        }

        const allowedCategories = [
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

        const allowedPaymentMethods = [
            "Cash",
            "UPI",
            "Card",
            "Net Banking",
            "Other",
        ];

        if (!allowedCategories.includes(category)) {
            return NextResponse.json(
                { success: false, message: "Invalid expense category" },
                { status: 400 }
            );
        }

        const selectedPaymentMethod = paymentMethod || "UPI";

        if (!allowedPaymentMethods.includes(selectedPaymentMethod)) {
            return NextResponse.json(
                { success: false, message: "Invalid payment method" },
                { status: 400 }
            );
        }

        let expenseDate = new Date();

        if (date) {
            expenseDate = new Date(date);

            if (Number.isNaN(expenseDate.getTime())) {
                return NextResponse.json(
                    { success: false, message: "Invalid expense date" },
                    { status: 400 }
                );
            }
        }

        const expense = await Expense.create({
            userId: session.user.id,
            title: title.trim(),
            amount: parsedAmount,
            category,
            paymentMethod: selectedPaymentMethod,
            date: expenseDate,
            notes: notes?.trim() || "",
            isAiScanned: isAiScanned === true,
        });

        return NextResponse.json(
            {
                success: true,
                message: "Expense added successfully",
                expense,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Add expense error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to add expense" },
            { status: 500 }
        );
    }
}
