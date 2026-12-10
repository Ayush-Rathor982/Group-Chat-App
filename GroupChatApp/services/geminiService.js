
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const MODEL = "gemini-3.8-flash";

const suggestionSchema = {
    type: "OBJECT",
    properties: {
        suggestions: {
            type: "ARRAY",
            items: {
                type: "STRING"
            }
        }
    },
    required: ["suggestions"]
};


// ========================================
// COMMON GEMINI RESPONSE FUNCTION
// ========================================

async function generateSuggestions(prompt, count = 3) {

    const response = await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: suggestionSchema,
            temperature: 0.7,
            maxOutputTokens: 200
        }
    });

    const result = JSON.parse(response.text);

    if (!Array.isArray(result.suggestions)) {
        throw new Error("Invalid Gemini response");
    }

    return result.suggestions
        .filter(item => typeof item === "string" && item.trim())
        .map(item => item.trim())
        .slice(0, count);
}


// ========================================
// PREDICTIVE TYPING
// ========================================

async function getPredictiveSuggestions(
    text,
    context = [],
    tone = "casual"
) {

    const prompt = `
You are an AI typing assistant inside a chat application.

Generate exactly 3 short, natural continuations
for the user's unfinished message.

Current text:
"${text}"

Recent conversation:
${context.join("\n")}

User's preferred tone:
${tone}

Rules:
1. Continue the existing sentence naturally.
2. Do not repeat the text already typed.
3. Suggestions should be concise.
4. Make suggestions relevant to the conversation.
5. Match the user's preferred tone.
6. Emojis may be used if appropriate.
7. Do not generate offensive, harmful or inappropriate content.
8. Return only JSON matching the required schema.
`;

    return generateSuggestions(prompt, 3);
}


// ========================================
// SMART REPLIES
// ========================================

async function getSmartReplies(
    incomingMessage,
    context = [],
    tone = "casual"
) {

    const prompt = `
You are an AI assistant inside a chat application.

Generate exactly 3 short reply suggestions
for the user to respond to an incoming message.

Incoming message:
"${incomingMessage}"

Recent conversation:
${context.join("\n")}

User's preferred tone:
${tone}

Rules:
1. Replies must be relevant to the incoming message.
2. Keep replies short and conversational.
3. Provide different possible responses.
4. Match the preferred tone.
5. Use emojis only when appropriate.
6. Do not invent facts or commitments on behalf of the user.
7. Do not generate offensive, harmful or inappropriate content.
8. Return only JSON matching the required schema.
`;

    return generateSuggestions(prompt, 3);
}


module.exports = {
    getPredictiveSuggestions,
    getSmartReplies
};
