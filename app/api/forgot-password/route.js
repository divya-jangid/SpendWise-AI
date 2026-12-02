
import { NextResponse } from 'next/server';
import crypto from 'crypto';

import connectDB from '../../../lib/db';
import User from '../../../models/user';
import { sendGmailEmail } from '../../../lib/gmailMailer';

export async function POST(request) {
    try {
        await connectDB();

        const { email } = await request.json();

        // Check required field
        if (!email) {
            return NextResponse.json(
                { message: 'Email is required' },
                { status: 400 }
            );
        }

        // Find user
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });
        console.log("User Found:", !!user);

        

        // Generic response for security
        if (!user) {
            return NextResponse.json({
                message: 'If an account exists with this email, a password reset link will be sent.'
            });
        }

        // Generate reset token
        const resetToken = crypto.randomBytes(32).toString('hex');

        // Hash token before storing
        const hashedToken = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');

        // Set token expiry (15 minutes)
        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

        await user.save();

        // Generate reset link
        const resetLink = `${request.nextUrl.origin}/account/reset-password?token=${resetToken}`;

        // Send reset email
        await sendGmailEmail({
            to: user.email,
            subject: 'Reset Your SpendWise AI Password',
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2>SpendWise AI Password Reset</h2>

                    <p>We received a request to reset your password.</p>

                    <p>Click the button below to reset your password:</p>

                    <a href="${resetLink}"
                       style="display:inline-block; padding:12px 20px;
                       background:#6D28D9; color:#ffffff;
                       text-decoration:none; border-radius:8px;">
                        Reset Password
                    </a>

                    <p>This link will expire in 15 minutes.</p>

                    <p>If you did not request this, please ignore this email.</p>
                </div>
            `
        });

        console.log("Reset Email Sent Successfully");

        return NextResponse.json({
            message: 'If an account exists with this email, a password reset link will be sent.'
        });

    } catch (error) {
        console.error('Forgot Password Error:', error);

        return NextResponse.json(
            { message: 'Something went wrong. Please try again.' },
            { status: 500 }
        );
    }
}
