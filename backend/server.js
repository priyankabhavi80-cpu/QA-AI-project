const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { executeQuery } = require('./db');
const { translatePromptToSQL } = require('./nlpEngine');

const app = express();
const PORT = process.env.PORT || 5001;

// Middlewares
app.use(cors());
app.use(express.json());

/**
 * GET /api/status
 * Dynamic database connection health check.
 */
app.get('/api/status', async (req, res) => {
  try {
    const { results } = await executeQuery('SELECT 1 + 1 AS connection_test');
    res.json({
      status: 'online',
      message: 'Server and Database Connection Pool are operational.',
      test: results[0]
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to connect to MySQL database.',
      details: error.message
    });
  }
});

/**
 * POST /api/query
 * MCP-Style natural language database tool dispatcher.
 * 
 * Flow:
 * 1. AI interprets prompt (NLP to SQL conversion).
 * 2. Tool / Database operation executed (MySQL execution via mysql2).
 * 3. Response formatted and returned to frontend.
 */
app.post('/api/query', async (req, res) => {
  const { prompt, apiConfig } = req.body;

  if (!prompt || prompt.trim() === '') {
    return res.status(400).json({ error: 'A natural language prompt is required.' });
  }

  console.log(`\n========================================`);
  console.log(`[MCP Query Received] Prompt: "${prompt}"`);
  console.log(`========================================`);

  const workflowLogs = [];

  try {
    // -------------------------------------------------------------
    // MCP STEP 1: AI INTERPRETS PROMPT
    // -------------------------------------------------------------
    // The assistant receives a natural query (e.g. "Show users older than 30")
    // and invokes its AI engine to translate it into a structured SQL command.
    const startTimeInterpret = Date.now();
    workflowLogs.push({ step: 1, name: 'AI Prompt Interpretation', status: 'pending', desc: 'Analyzing prompt and generating SQL...' });
    
    const { query: sqlQuery, source } = await translatePromptToSQL(prompt, apiConfig);
    
    const timeInterpret = Date.now() - startTimeInterpret;
    workflowLogs[0] = {
      step: 1,
      name: 'AI Prompt Interpretation',
      status: 'completed',
      durationMs: timeInterpret,
      desc: `Generated SQL command using ${source}`,
      output: sqlQuery
    };
    
    console.log(`[MCP Step 1 Completed] Generated SQL query:\n${sqlQuery}`);

    // -------------------------------------------------------------
    // MCP STEP 2: TOOL/DATABASE OPERATION EXECUTED
    // -------------------------------------------------------------
    // The server takes the generated SQL query and runs it securely using
    // our MySQL database connection pool tool.
    const startTimeExec = Date.now();
    workflowLogs.push({ step: 2, name: 'Database Tool Execution', status: 'pending', desc: 'Connecting to database and running SQL command...' });
    
    const { results, fields } = await executeQuery(sqlQuery);
    
    const timeExec = Date.now() - startTimeExec;
    workflowLogs[1] = {
      step: 2,
      name: 'Database Tool Execution',
      status: 'completed',
      durationMs: timeExec,
      desc: `SQL query run successfully. Returned data rows.`,
      output: `Rows returned/affected: ${results.length || results.affectedRows || 0}`
    };

    console.log(`[MCP Step 2 Completed] Database executed SQL query in ${timeExec}ms.`);

    // -------------------------------------------------------------
    // MCP STEP 3: RESPONSE RETURNED
    // -------------------------------------------------------------
    // The server formats the database output (both for tabular rows or 
    // insert/update metadata confirmations) and packages it with the step logs
    // to present the full tool execution chain back to the client application.
    let responseMessage = 'Query executed successfully.';
    let isMutation = false;

    // Detect if we ran an INSERT, UPDATE, or DELETE
    if (results && results.affectedRows !== undefined) {
      isMutation = true;
      if (results.insertId) {
        responseMessage = `Successfully inserted new record! Inserted Row ID: ${results.insertId}.`;
      } else {
        responseMessage = `Successfully updated database. Affected rows: ${results.affectedRows}.`;
      }
    } else if (results && results.length === 0) {
      responseMessage = 'No matching records found in the database.';
    } else {
      responseMessage = `Retrieved ${results.length} record(s).`;
    }

    console.log(`[MCP Step 3 Completed] Formatting payload for React Client.`);
    
    res.json({
      success: true,
      prompt,
      sql: sqlQuery,
      source,
      isMutation,
      message: responseMessage,
      data: results,
      workflow: workflowLogs
    });

  } catch (error) {
    console.error(`[MCP Workflow Error]`, error.message);
    
    // Fail-safe workflow update
    const failedStep = workflowLogs.find(step => step.status === 'pending') || { step: 2, name: 'Database Tool Execution' };
    failedStep.status = 'failed';
    failedStep.desc = `Error occurred: ${error.message}`;

    res.status(500).json({
      success: false,
      prompt,
      error: error.message,
      sql: error.sql || null,
      workflow: workflowLogs
    });
  }
});

// Start Express Listener
app.listen(PORT, () => {
  console.log(`\n🚀 AI-Powered Database Assistant Backend running on http://localhost:${PORT}`);
  console.log(`👉 Test Status Endpoint: http://localhost:${PORT}/api/status`);
});
