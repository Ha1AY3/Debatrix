import axios from "axios";
import config from "../config/config.js";

interface EmailOptions {
    to: string,
    subject: string,
    text: string,
    html: string
}

export async function sendEmail({ to, subject, text, html }: EmailOptions): Promise<unknown> {
    try {
        const response = await axios.post("https://api.brevo.com/v3/smtp/email", {
            sender: {
                name: "Debatrix",
                email: config.GMAIL_USER
            },
            to: [{ email: to }],
            subject,
            htmlContent: html || text
        }, {
            headers: {
                "api-key": config.BREVO_API_KEY,
                "Content-Type": "application/json",
                "Accept": "application/json"
            }
        })

        return response.data;
    } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
            console.log("Status:", error.response?.status);
            console.error("Brevo error: ", error.response?.data || error.message);
        } else if (error instanceof Error) {
            console.log("Error:", error.message);
        }
        throw error;
    }
}