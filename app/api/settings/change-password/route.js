
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import User from "@/models/user";

export async function PATCH(request) {
    try {
        // 1. Check authentication
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, message: "Please login first" },
                { status: 401 }
            );
        }

        // 2. Read request body
        const body = await request.json();
        const { currentPassword, newPassword } = body;

        if (
            typeof currentPassword !== "string" ||
            typeof newPassword !== "string" ||
            !currentPassword ||
            !newPassword
        ) {
            return NextResponse.json(
                { success: false, message: "All fields are required" },
                { status: 400 }
            );
        }

        // 3. Validate new password
        if (newPassword.length < 6 || newPassword.length > 128) {
            return NextResponse.json(
                {
                    success: false,
                    message: "New password must be between 6 and 128 characters"
                },
                { status: 400 }
            );
        }

        if (currentPassword === newPassword) {
            return NextResponse.json(
                {
                    success: false,
                    message: "New password must be different from current password"
                },
                { status: 400 }
            );
        }

        // 4. Connect database
        await connectDB();

        // 5. Find user with password
        const user = await User.findById(session.user.id).select("+password");

        if (!user) {
            return NextResponse.json(
                { success: false, message: "User not found" },
                { status: 404 }
            );
        }

        // 6. Check whether user has a local password
        if (!user.password) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Password change is not available for this account"
                },
                { status: 400 }
            );
        }

        // 7. Verify current password
        const isPasswordValid = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isPasswordValid) {
            return NextResponse.json(
                { success: false, message: "Current password is incorrect" },
                { status: 400 }
            );
        }

        // 8. Hash and save new password
        user.password = await bcrypt.hash(newPassword, 12);
        await user.save();

        return NextResponse.json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (error) {
        console.error("Change Password Error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to change password" },
            { status: 500 }
        );
    }
}
