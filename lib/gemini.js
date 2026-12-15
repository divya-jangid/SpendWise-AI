
import { GoogleGenAI } from '@google/genai';

// Retry helper for temporary Gemini errors
const generateWithRetry = async (ai, request) => {
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            return await ai.models.generateContent(request);
        } catch (error) {
            const errorMessage = error?.message || "";

            const isTemporaryError =
                error?.status === 503 ||
                error?.status === 429 ||
                error?.statusCode === 503 ||
                error?.statusCode === 429 ||
                errorMessage.includes("UNAVAILABLE") ||
                errorMessage.includes("RESOURCE_EXHAUSTED") ||
                errorMessage.includes('"code":503') ||
                errorMessage.includes('"code":429');

            if (!isTemporaryError || attempt === maxAttempts) {
                throw error;
            }

            const delay = attempt * 2000;

            console.warn(
                `Gemini temporarily unavailable. Retrying in ${delay / 1000} seconds...`
            );

            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
};

// RECEIPT SCANNER
export const scanReceipt = async ({ imageBase64, mimeType }) => {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error('Gemini API key is missing');
    }

    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    });

    const prompt = `
        Analyze this receipt image and extract expense details.

        Return only valid JSON in this exact format:
        {
            "title": "string",
            "amount": number,
            "category": "Food | Groceries | Transport | Shopping | Bills | Health | Education | Entertainment | Rent | Travel | Other",
            "date": "YYYY-MM-DD"
        }

        Rules:
        - Extract the final payable amount.
        - Use the most appropriate category from the given list.
        - Extract the receipt date in YYYY-MM-DD format.
        - If a field cannot be identified, use null.
        - Do not guess missing values.
        - Return JSON only, without markdown.
    `;

    const response = await generateWithRetry(ai, {
        model: 'gemini-3.5-flash-lite',
        contents: [
            {
                inlineData: {
                    data: imageBase64,
                    mimeType
                }
            },
            prompt
        ],
        config: {
            responseMimeType: 'application/json'
        }
    });

    return JSON.parse(response.text);
};


// AI BUDGET ADVISOR
export const generateBudgetAdvice = async (budgetData) => {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error('Gemini API key is missing');
    }

    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    });

    const prompt = `
        You are a personal finance budget advisor.

        Analyze the following user's actual monthly financial data:

        ${JSON.stringify(budgetData, null, 2)}

        Generate exactly 3 practical and personalized saving tips.

        Rules:
        - Use only the provided financial data.
        - Do not invent expenses, budgets or saving amounts.
        - Compare category budgets with actual spending.
        - Identify overspending where supported by data.
        - Give realistic and actionable suggestions.
        - If data is insufficient, clearly mention it.
        - Do not recommend changing financial records automatically.

        Return only valid JSON in this format:
        {
            "summary": "Short spending summary",
            "tips": [
                {
                    "title": "Tip title",
                    "description": "Actionable suggestion",
                    "category": "Category name or Overall",
                    "priority": "High | Medium | Low"
                }
            ]
        }
    `;

    const response = await generateWithRetry(ai, {
        model: 'gemini-3.5-flash-lite',
        contents: prompt,
        config: {
            responseMimeType: 'application/json'
        }
    });

    return JSON.parse(response.text);
};
