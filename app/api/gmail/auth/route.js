
import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import gmailOAuth from "@/lib/gmailOAuth";

export async function GET() {
    try {
        // Generate a secure state value
        const state = randomBytes(32).toString("hex");

        // Generate Google authorization URL
        const authUrl = gmailOAuth.generateAuthUrl({
            access_type: "offline",
            prompt: "consent",
            scope: [
                "https://www.googleapis.com/auth/gmail.send"
            ],
            state,
        });

        // Redirect user to Google consent screen
        const response = NextResponse.redirect(authUrl);

        // Store state securely for callback verification
        response.cookies.set("gmail_oauth_state", state, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 600,
        });

        return response;

    } catch (error) {
        console.error("Gmail OAuth Error:", error);

        return NextResponse.json(
            { message: "Failed to generate Gmail authorization URL" },
            { status: 500 }
        );
    }
}
