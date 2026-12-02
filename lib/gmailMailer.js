
import { google } from "googleapis";
import gmailOAuth from "@/lib/gmailOAuth";

export async function sendGmailEmail({ to, subject, html }) {
    try {
        const refreshToken = process.env.GMAIL_REFRESH_TOKEN;
        const senderEmail = process.env.GMAIL_USER_EMAIL;

        if (!refreshToken || !senderEmail) {
            throw new Error("Gmail credentials are missing.");
        }

        // Set Refresh Token
        gmailOAuth.setCredentials({
            refresh_token: refreshToken,
        });

        // Create Gmail API client
        const gmail = google.gmail({
            version: "v1",
            auth: gmailOAuth,
        });

        // Create email message
        const message = [
            `From: ${senderEmail}`,
            `To: ${to}`,
            `Subject: =?UTF-8?B?${Buffer.from(subject).toString("base64")}?=`,
            "MIME-Version: 1.0",
            'Content-Type: text/html; charset="UTF-8"',
            "Content-Transfer-Encoding: base64",
            "",
            Buffer.from(html, "utf-8").toString("base64"),
        ].join("\r\n");

        // Convert message into Base64URL format
        const encodedMessage = Buffer
            .from(message)
            .toString("base64url");

        // Send email using Gmail API
        const result = await gmail.users.messages.send({
            userId: "me",
            requestBody: {
                raw: encodedMessage,
            },
        });

        return result.data;

    } catch (error) {
        console.error("Gmail Email Error:", error);
        throw error;
    }
}
