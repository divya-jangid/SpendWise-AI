import { NextResponse } from "next/server";
import { sendGmailEmail } from "@/lib/gmailMailer";

export async function POST(request) {
    try {
        const { to } = await request.json();

        if (!to) {
            return NextResponse.json(
                { message: "Recipient email is required." },
                { status: 400 }
            );
        }

        const result = await sendGmailEmail({
            to,
            subject: "SpendWise AI - Gmail API Test",
            html: `
                <div style="font-family: Arial, sans-serif;">
                    <h2>Gmail API Working! 🎉</h2>
                    <p>Your SpendWise AI Gmail integration is working successfully.</p>
                    <p>This is a test email sent using Gmail API.</p>
                </div>
            `,
        });

        return NextResponse.json({
            success: true,
            message: "Test email sent successfully!",
            messageId: result.id,
        });

    } catch (error) {
        console.error("Test Email Error:", error);

        return NextResponse.json(
            { message: "Failed to send test email." },
            { status: 500 }
        );
    }
}