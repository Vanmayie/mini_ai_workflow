require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { executeFlow } = require('./src/executor');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Store for tracking webhook calls (for demo purposes)
const webhookLogs = [];

// Main flow execution endpoint
app.post('/execute', async (req, res) => {
    try {
        const { nodes, edges, inputData } = req.body;

        console.log('\n' + '='.repeat(50));
        console.log('[FLOW] Execution Started');
        console.log('='.repeat(50));
        console.log('[INPUT] User Message:', inputData.userMessage);
        console.log('[INPUT] Keyword to check:', inputData.keyword);

        const result = await executeFlow(nodes, edges, inputData);

        console.log('[RESULT] Condition Result:', result.conditionResult ? 'TRUE' : 'FALSE');
        console.log('[RESULT] AI Response:', result.aiResponse);
        console.log('[RESULT] Webhook Called:', result.webhookCalled ? 'Yes' : 'No');
        console.log('[RESULT] Final Response:', result.finalResponse);
        console.log('='.repeat(50) + '\n');

        res.json(result);
    } catch (error) {
        console.error('[ERROR] Execution Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Test webhook endpoint (receives webhook calls)
app.post('/webhook-test', (req, res) => {
    const timestamp = new Date().toISOString();
    console.log('\n[WEBHOOK] Received at', timestamp);
    console.log('   Data:', JSON.stringify(req.body, null, 2));

    webhookLogs.push({
        timestamp,
        data: req.body
    });

    res.json({
        success: true,
        message: 'Webhook received successfully',
        timestamp
    });
});

// Get webhook logs
app.get('/webhook-logs', (req, res) => {
    res.json(webhookLogs);
});

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'workflow-executor',
        aiMode: process.env.GEMINI_API_KEY ? 'Gemini AI' : 'Mock'
    });
});

app.listen(PORT, () => {
    console.log('\n' + '='.repeat(50));
    console.log('[SERVER] Mini AI Workflow Builder - Backend');
    console.log('='.repeat(50));
    console.log(`[SERVER] Running at http://localhost:${PORT}`);
    console.log(`[CONFIG] AI Mode: ${process.env.GEMINI_API_KEY ? 'Gemini AI (Real)' : 'Mock'}`);
    console.log(`[CONFIG] Webhook test endpoint: http://localhost:${PORT}/webhook-test`);
    console.log('='.repeat(50) + '\n');
});
