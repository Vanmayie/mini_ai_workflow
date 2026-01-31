const {
    handleUserInput,
    handleCondition,
    handleAIResponse,
    handleWebhook,
    handleEnd
} = require('./handlers');

/**
 * Execute the workflow based on nodes, edges, and input data
 * 
 * Flow:
 * User Input → Condition
 *   TRUE  → AI Response → Webhook → End
 *   FALSE → AI Response → End (no webhook)
 */
async function executeFlow(nodes, edges, inputData) {
    const { userMessage, keyword, webhookUrl } = inputData;

    // Step 1: Process User Input
    const processedMessage = handleUserInput(userMessage);

    // Step 2: Check Condition (keyword match)
    const conditionResult = handleCondition(processedMessage, keyword);

    // Step 3: Generate AI Response (await the async call)
    const aiResponse = await handleAIResponse(processedMessage, conditionResult);

    // Step 4: Call Webhook (only if condition is TRUE)
    let webhookCalled = false;
    if (conditionResult) {
        webhookCalled = await handleWebhook(webhookUrl, {
            userMessage: processedMessage,
            aiResponse: aiResponse,
            timestamp: new Date().toISOString()
        });
    }

    // Step 5: Generate Final Response
    const finalResponse = handleEnd(aiResponse, conditionResult, webhookCalled);

    return {
        conditionResult,
        aiResponse,
        webhookCalled,
        finalResponse,
        path: conditionResult ? 'TRUE' : 'FALSE'
    };
}

module.exports = { executeFlow };
