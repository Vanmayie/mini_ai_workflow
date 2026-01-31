const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini AI
const genAI = process.env.GEMINI_API_KEY
    ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    : null;

/**
 * Handle User Input Node
 * Processes and returns the user message
 */
function handleUserInput(message) {
    return message?.trim() || '';
}

/**
 * Handle Condition Node
 * Checks if the message contains the specified keyword (case-insensitive)
 * Returns TRUE if keyword is found, FALSE otherwise
 */
function handleCondition(message, keyword) {
    if (!message || !keyword) return false;
    return message.toLowerCase().includes(keyword.toLowerCase());
}

/**
 * Sleep helper for retry delay
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Handle AI Response Node
 * Generates an AI response using Google Gemini API with retry logic
 */
async function handleAIResponse(message, conditionResult) {
    if (!genAI) {
        throw new Error('Gemini API key not configured. Please add GEMINI_API_KEY to .env file.');
    }

    const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash-latest';
    const model = genAI.getGenerativeModel({ model: modelName });

    const prompt = conditionResult
        ? `You are a highly capable AI assistant. The user has requested help with: "${message}"
        
Your task: Provide a COMPLETE, DIRECT, and ACTIONABLE response. Do NOT ask clarifying questions unless absolutely necessary.

Guidelines:
- If asked to write something (essay, email, code, etc.), write it completely
- If asked to explain something, provide a thorough explanation
- If asked to help with a task, give step-by-step instructions or complete the task
- Be specific, detailed, and helpful
- Only ask for clarification if the request is genuinely ambiguous

Now respond to the user's request:`
        : `You are a friendly and helpful AI assistant. Respond naturally to: "${message}"
        
Provide a complete, engaging response. Be conversational but informative.`;

    // Retry logic with exponential backoff
    const maxRetries = 3;
    let lastError;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`[AI] Calling Gemini AI (attempt ${attempt}/${maxRetries})...`);
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();
            console.log('[AI] Gemini AI response received');
            return text;
        } catch (error) {
            lastError = error;
            console.error(`[AI ERROR] Gemini AI error (attempt ${attempt}):`, error.message);

            // Check if it's a rate limit error (429)
            if (error.message.includes('429') || error.message.includes('quota')) {
                if (attempt < maxRetries) {
                    const waitTime = Math.pow(2, attempt) * 1000; // Exponential backoff: 2s, 4s, 8s
                    console.log(`[AI] Rate limited. Waiting ${waitTime / 1000}s before retry...`);
                    await sleep(waitTime);
                    continue;
                }
            }

            // For non-429 errors, don't retry
            break;
        }
    }

    // All retries failed - throw the error
    throw new Error(`Gemini AI failed after ${maxRetries} attempts: ${lastError.message}`);
}

/**
 * Handle Webhook Node
 * Sends the AI response to the configured webhook URL via POST
 * Returns true if successful, false otherwise
 */
async function handleWebhook(webhookUrl, data) {
    if (!webhookUrl) {
        console.log('[WEBHOOK WARNING] No webhook URL configured');
        return false;
    }

    try {
        const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        if (response.ok) {
            console.log('[WEBHOOK] Called successfully:', webhookUrl);
            return true;
        } else {
            console.log('[WEBHOOK WARNING] Returned non-OK status:', response.status);
            return false;
        }
    } catch (error) {
        console.log('[WEBHOOK ERROR] Call failed:', error.message);
        return false;
    }
}

/**
 * Handle End Node
 * Generates the final response to return to the user
 */
function handleEnd(aiResponse, conditionResult, webhookCalled) {
    let finalResponse = aiResponse;

    if (conditionResult && webhookCalled) {
        finalResponse += '\n\n[INFO] Response also sent to webhook';
    } else if (conditionResult && !webhookCalled) {
        finalResponse += '\n\n[WARNING] Webhook notification failed';
    }

    return finalResponse;
}

module.exports = {
    handleUserInput,
    handleCondition,
    handleAIResponse,
    handleWebhook,
    handleEnd
};
