
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import User from "@/models/user";

const allowedCurrencies = ["INR", "USD", "EUR", "GBP"];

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

        const user = await User.findById(session.user.id)
            .select("name email image monthlyBudget currency")
            .lean();

        if (!user) {
            return NextResponse.json(
                { success: false, message: "User not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            user,
        });
    } catch (error) {
        console.error("Fetch settings error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch settings" },
            { status: 500 }
        );
    }
}

export async function PATCH(request) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: "Please login first" },
                { status: 401 }
            );
        }

        let body;

        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { success: false, message: "Invalid request data" },
                { status: 400 }
            );
        }

        const updateData = {};

        if (body.name !== undefined) {
            if (
                typeof body.name !== "string" ||
                !body.name.trim()
            ) {
                return NextResponse.json(
                    { success: false, message: "Please enter a valid name" },
                    { status: 400 }
                );
            }

            updateData.name = body.name.trim();
        }

        if (body.monthlyBudget !== undefined) {
            const monthlyBudget = Number(body.monthlyBudget);

            if (
                body.monthlyBudget === "" ||
                !Number.isFinite(monthlyBudget) ||
                monthlyBudget < 1
            ) {
                return NextResponse.json(
                    { success: false, message: "Please enter a valid monthly budget" },
                    { status: 400 }
                );
            }

            updateData.monthlyBudget = monthlyBudget;
        }

        if (body.currency !== undefined) {
            if (!allowedCurrencies.includes(body.currency)) {
                return NextResponse.json(
                    { success: false, message: "Invalid currency" },
                    { status: 400 }
                );
            }

            updateData.currency = body.currency;
        }

        if (Object.keys(updateData).length === 0) {
            return NextResponse.json(
                { success: false, message: "No valid fields to update" },
                { status: 400 }
            );
        }

        await connectDB();

        const user = await User.findByIdAndUpdate(
            session.user.id,
            { $set: updateData },
            {
                new: true,
                runValidators: true,
            }
        ).select("name email image monthlyBudget currency");

        if (!user) {
            return NextResponse.json(
                { success: false, message: "User not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Settings updated successfully",
            user,
        });
    } catch (error) {
        console.error("Update settings error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to update settings" },
            { status: 500 }
        );
    }
}
