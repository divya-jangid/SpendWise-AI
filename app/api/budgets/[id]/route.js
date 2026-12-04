
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import User from "@/models/user";
import Budget from "@/models/budget";

// PUT: Update category budget
export async function PUT(request, { params }) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: "Please login first" },
                { status: 401 }
            );
        }

        await connectDB();

        const { id } = await params;

        if (!mongoose.isValidObjectId(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid budget ID" },
                { status: 400 }
            );
        }

        const budget = await Budget.findOne({
            _id: id,
            userId: session.user.id
        });

        if (!budget) {
            return NextResponse.json(
                { success: false, message: "Budget not found" },
                { status: 404 }
            );
        }

        const body = await request.json();
        const { amount } = body;

        const updatedAmount = Number(amount);

        if (!Number.isFinite(updatedAmount) || updatedAmount < 1) {
            return NextResponse.json(
                { success: false, message: "Budget amount must be at least 1" },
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

        const otherBudgetsTotal = await Budget.aggregate([
            {
                $match: {
                    userId: user._id,
                    month: budget.month,
                    _id: { $ne: budget._id }
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$amount" }
                }
            }
        ]);

        const totalAfterUpdate =
            (otherBudgetsTotal[0]?.total || 0) + updatedAmount;

        if (totalAfterUpdate > user.monthlyBudget) {
            return NextResponse.json(
                {
                    success: false,
                    message: `Category budgets total cannot exceed your monthly budget of ${user.monthlyBudget}`
                },
                { status: 400 }
            );
        }

        budget.amount = updatedAmount;
        await budget.save();

        return NextResponse.json({
            success: true,
            message: "Budget updated successfully",
            budget
        });

    } catch (error) {
        console.error("Update budget error:", error);

        return NextResponse.json(
            { success: false, message: "Unable to update budget" },
            { status: 500 }
        );
    }
}


// DELETE: Delete category budget
export async function DELETE(request, { params }) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: "Please login first" },
                { status: 401 }
            );
        }

        await connectDB();

        const { id } = await params;

        if (!mongoose.isValidObjectId(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid budget ID" },
                { status: 400 }
            );
        }

        const budget = await Budget.findOneAndDelete({
            _id: id,
            userId: session.user.id
        });

        if (!budget) {
            return NextResponse.json(
                { success: false, message: "Budget not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Budget deleted successfully"
        });

    } catch (error) {
        console.error("Delete budget error:", error);

        return NextResponse.json(
            { success: false, message: "Unable to delete budget" },
            { status: 500 }
        );
    }
}
