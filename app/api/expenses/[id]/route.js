
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import Expense from "@/models/expense";

// GET: Fetch Single Expense
export async function GET(request, { params }) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: "Please login first" },
                { status: 401 }
            );
        }

        const { id } = await params;

        if (!mongoose.isValidObjectId(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid expense ID" },
                { status: 400 }
            );
        }

        await connectDB();

        const expense = await Expense.findOne({
            _id: id,
            userId: session.user.id,
        }).lean();

        if (!expense) {
            return NextResponse.json(
                { success: false, message: "Expense not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Expense fetched successfully",
            expense,
        });

    } catch (error) {
        console.error("Get single expense error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch expense" },
            { status: 500 }
        );
    }
}

// PUT: Update Expense
export async function PUT(request, { params }) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: "Please login first" },
                { status: 401 }
            );
        }

        const { id } = await params;

        if (!mongoose.isValidObjectId(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid expense ID" },
                { status: 400 }
            );
        }

        await connectDB();

        const body = await request.json();

        const allowedCategories = [
            "Food", "Groceries", "Transport", "Shopping",
            "Bills", "Health", "Education", "Entertainment",
            "Rent", "Travel", "Other",
        ];

        const allowedPaymentMethods = [
            "Cash", "UPI", "Card", "Net Banking", "Other",
        ];

        const updateData = {};


        if (body.isAiScanned !== undefined) {
         if (typeof body.isAiScanned !== "boolean") {
              return NextResponse.json(
            { success: false, message: "Invalid AI scan status" },
            { status: 400 }
        );
    }

    updateData.isAiScanned = body.isAiScanned;
}

        if (body.title !== undefined) {
            if (typeof body.title !== "string" || !body.title.trim()) {
                return NextResponse.json(
                    { success: false, message: "Invalid title" },
                    { status: 400 }
                );
            }
            updateData.title = body.title.trim();
        }

        if (body.amount !== undefined) {
            const amount = Number(body.amount);

            if (!Number.isFinite(amount) || amount < 1) {
                return NextResponse.json(
                    { success: false, message: "Invalid amount" },
                    { status: 400 }
                );
            }
            updateData.amount = amount;
        }

        if (body.category !== undefined) {
            if (!allowedCategories.includes(body.category)) {
                return NextResponse.json(
                    { success: false, message: "Invalid category" },
                    { status: 400 }
                );
            }
            updateData.category = body.category;
        }

        if (body.paymentMethod !== undefined) {
            if (!allowedPaymentMethods.includes(body.paymentMethod)) {
                return NextResponse.json(
                    { success: false, message: "Invalid payment method" },
                    { status: 400 }
                );
            }
            updateData.paymentMethod = body.paymentMethod;
        }

        if (body.date !== undefined) {
            const date = new Date(body.date);

            if (Number.isNaN(date.getTime())) {
                return NextResponse.json(
                    { success: false, message: "Invalid date" },
                    { status: 400 }
                );
            }
            updateData.date = date;
        }

        if (body.notes !== undefined) {
            if (typeof body.notes !== "string") {
                return NextResponse.json(
                    { success: false, message: "Invalid notes" },
                    { status: 400 }
                );
            }
            updateData.notes = body.notes.trim();
        }

        if (Object.keys(updateData).length === 0) {
            return NextResponse.json(
                { success: false, message: "No fields to update" },
                { status: 400 }
            );
        }

        const expense = await Expense.findOneAndUpdate(
            {
                _id: id,
                userId: session.user.id,
            },
            { $set: updateData },
            { new: true, runValidators: true }
        );

        if (!expense) {
            return NextResponse.json(
                { success: false, message: "Expense not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Expense updated successfully",
            expense,
        });

    } catch (error) {
        console.error("Update expense error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to update expense" },
            { status: 500 }
        );
    }
}

// DELETE: Delete Expense
export async function DELETE(request, { params }) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: "Please login first" },
                { status: 401 }
            );
        }

        const { id } = await params;

        if (!mongoose.isValidObjectId(id)) {
            return NextResponse.json(
                { success: false, message: "Invalid expense ID" },
                { status: 400 }
            );
        }

        await connectDB();

        const expense = await Expense.findOneAndDelete({
            _id: id,
            userId: session.user.id,
        });

        if (!expense) {
            return NextResponse.json(
                { success: false, message: "Expense not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Expense deleted successfully",
        });

    } catch (error) {
        console.error("Delete expense error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to delete expense" },
            { status: 500 }
        );
    }
}
