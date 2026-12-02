
import { NextResponse } from "next/server";
import gmailOAuth from "@/lib/gmailOAuth";

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);

        const code = searchParams.get("code");
        const state = searchParams.get("state");
        const error = searchParams.get("error");

        // Check if Google authorization was denied
        if (error) {
            return NextResponse.json(
                { message: "Google authorization denied." },
                { status: 400 }
            );
        }

        // Verify OAuth state
        const savedState = request.cookies.get("gmail_oauth_state")?.value;

        if (!code || !state || !savedState || state !== savedState) {
            return NextResponse.json(
                { message: "Invalid OAuth state or authorization code." },
                { status: 400 }
            );
        }

        // Exchange authorization code for tokens
        const { tokens } = await gmailOAuth.getToken(code);

        if (!tokens.refresh_token) {
            return NextResponse.json(
                {
                    message: "Refresh token not received. Try authorization again."
                },
                { status: 400 }
            );
        }

        // Show refresh token in server terminal
        console.log("GMAIL_REFRESH_TOKEN:", tokens.refresh_token);

        const response = NextResponse.json({
            success: true,
            message: "Gmail authorization successful. Check server terminal."
        });

        response.cookies.delete("gmail_oauth_state");

        return response;

    } catch (error) {
        console.error("Gmail OAuth Callback Error:", error);

        return NextResponse.json(
            { message: "Gmail authorization failed." },
            { status: 500 }
        );
    }
}
