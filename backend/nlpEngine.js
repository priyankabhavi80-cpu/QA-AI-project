const axios = require('axios');
require('dotenv').config();

// System prompt describing the database schema and instructing the AI to output RAW SQL
const SYSTEM_PROMPT = `You are a Senior SQL Expert and AI Database Assistant.
Translate the user's natural language request into a clean, syntactically correct MySQL query.

DATABASE SCHEMA:
1. Customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    city VARCHAR(50) NOT NULL,
    age INT NOT NULL,
    created_at TIMESTAMP
)
2. Orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL, -- references Customers(id)
    product_name VARCHAR(100) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    order_date DATE NOT NULL
)
3. UserNames (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL,
    age INT NOT NULL
)
4. RegistrationDetails (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username_id INT NOT NULL, -- references UserNames(id)
    registration_date DATE NOT NULL,
    status VARCHAR(20), -- 'Active', 'Pending', 'Suspended'
    ip_address VARCHAR(45)
)

CRITICAL INSTRUCTIONS:
- Return ONLY the executable SQL query.
- Do NOT wrap the query in markdown code blocks (\`\`\`sql ... \`\`\`).
- Do NOT provide explanations, justifications, or extra text.
- Use explicit JOINs when queries require fields from multiple tables (e.g., matching Orders to Customers or RegistrationDetails to UserNames).
- For safety, do NOT generate destructive queries (DROP, TRUNCATE, DELETE database/table). Only SELECT, INSERT, UPDATE, or JOIN/DELETE records.
- Ensure column names match the schema exactly.
`;

/**
 * Smart rule-based query parser used as a fallback or default offline engine.
 * Directly handles required operations: SELECT, INSERT, UPDATE, JOINs.
 *
 * @param {string} prompt - Natural language prompt from the user.
 * @returns {string|null} - Generated SQL query or null if unsupported.
 */
function runSmartRuleEngine(prompt) {
  const normalized = prompt.toLowerCase().trim();

  // 1. SELECT Customers & Filters
  if (normalized.match(/^(show|list|get|select)\s+all\s+customers/)) {
    return 'SELECT * FROM Customers;';
  }
  if (normalized.match(/customers\s+from\s+([a-zA-Z\s]+)/)) {
    const cityMatch = prompt.match(/customers\s+from\s+([a-zA-Z\s]+)/i);
    const city = cityMatch ? cityMatch[1].trim() : 'New York';
    return `SELECT * FROM Customers WHERE city = '${city}';`;
  }
  if (normalized.match(/(show|list|get|select)\s+customers\s+above\s+age\s+(\d+)/) || normalized.match(/customers\s+older\s+than\s+(\d+)/)) {
    const ageMatch = prompt.match(/(\d+)/);
    const age = ageMatch ? ageMatch[0] : 30;
    return `SELECT * FROM Customers WHERE age > ${age};`;
  }

  // 2. SELECT UserNames & Filters
  if (normalized.match(/^(show|list|get|select)\s+all\s+users/)) {
    return 'SELECT * FROM UserNames;';
  }
  if (normalized.match(/(show|list|get|select)\s+users\s+above\s+age\s+(\d+)/) || normalized.match(/users\s+older\s+than\s+(\d+)/)) {
    const ageMatch = prompt.match(/(\d+)/);
    const age = ageMatch ? ageMatch[0] : 30;
    return `SELECT * FROM UserNames WHERE age > ${age};`;
  }

  // 3. JOIN Queries (Orders & Customers)
  if (normalized.match(/orders\s+(for|of)\s+([a-zA-Z\s]+)/)) {
    const nameMatch = prompt.match(/orders\s+(for|of)\s+([a-zA-Z\s]+)/i);
    const name = nameMatch ? nameMatch[2].trim() : 'Alice Smith';
    return `SELECT c.name, c.email, o.product_name, o.amount, o.order_date \nFROM Customers c \nJOIN Orders o ON c.id = o.customer_id \nWHERE c.name LIKE '%${name}%';`;
  }
  if (normalized.match(/all\s+orders/) || normalized.match(/list\s+orders/)) {
    return 'SELECT o.id, c.name AS customer_name, o.product_name, o.amount, o.order_date \nFROM Orders o \nJOIN Customers c ON o.customer_id = c.id;';
  }

  // 4. JOIN Queries (UserNames & RegistrationDetails)
  if (normalized.match(/registration/)) {
    if (normalized.match(/active/)) {
      return `SELECT u.username, u.email, r.registration_date, r.status, r.ip_address \nFROM UserNames u \nJOIN RegistrationDetails r ON u.id = r.username_id \nWHERE r.status = 'Active';`;
    }
    return `SELECT u.username, u.email, r.registration_date, r.status, r.ip_address \nFROM UserNames u \nJOIN RegistrationDetails r ON u.id = r.username_id;`;
  }

  // 5. INSERT Operation
  // Example: "Add new customer named John Doe from Boston, age 29"
  if (normalized.match(/^(add|insert|create)\s+(new\s+)?customer/)) {
    const nameMatch = prompt.match(/name[d]?\s+([a-zA-Z\s]+)/i);
    const cityMatch = prompt.match(/from\s+([a-zA-Z\s]+)/i);
    const ageMatch = prompt.match(/age\s+(\d+)/i);

    const name = nameMatch ? nameMatch[1].trim() : 'John Doe';
    const city = cityMatch ? cityMatch[1].trim().split(/,|\s+age/)[0].trim() : 'Boston';
    const age = ageMatch ? ageMatch[1] : 29;
    const email = `${name.toLowerCase().replace(/\s+/g, '')}@example.com`;

    return `INSERT INTO Customers (name, email, city, age) VALUES ('${name}', '${email}', '${city}', ${age});`;
  }

  // 6. UPDATE Operation
  // Example: "Update customer Alice Smith to city San Francisco"
  if (normalized.match(/^(update|change|modify)\s+customer/)) {
    const nameMatch = prompt.match(/customer\s+([a-zA-Z\s]+)\s+to/i) || prompt.match(/customer\s+([a-zA-Z\s]+)\s+set/i);
    const cityMatch = prompt.match(/city\s+([a-zA-Z\s]+)/i);
    const ageMatch = prompt.match(/age\s+(\d+)/i);

    const name = nameMatch ? nameMatch[1].trim().split(/\s+to|\s+set/)[0].trim() : 'Alice Smith';
    
    let updates = [];
    if (cityMatch) updates.push(`city = '${cityMatch[1].trim()}'`);
    if (ageMatch) updates.push(`age = ${ageMatch[1]}`);

    if (updates.length === 0) {
      updates.push(`city = 'San Francisco'`); // Default fallback update
    }

    return `UPDATE Customers SET ${updates.join(', ')} WHERE name = '${name}';`;
  }

  // 7. General Select Table Fallback
  if (normalized.includes('registrationdetails') || normalized.includes('registration details')) {
    return 'SELECT * FROM RegistrationDetails;';
  }
  if (normalized.includes('usernames') || normalized.includes('user names')) {
    return 'SELECT * FROM UserNames;';
  }
  if (normalized.includes('orders')) {
    return 'SELECT * FROM Orders;';
  }
  if (normalized.includes('customers')) {
    return 'SELECT * FROM Customers;';
  }

  // Generic final fallback
  return 'SELECT * FROM Customers LIMIT 5;';
}

/**
 * Primary API entry-point to translate text to SQL query.
 * This represents the "AI Interprets Prompt" segment of the MCP flow.
 *
 * @param {string} prompt - User request.
 * @param {object} apiConfig - Credentials sent by frontend or environment.
 * @returns {Promise<{query: string, source: string}>}
 */
async function translatePromptToSQL(prompt, apiConfig = {}) {
  const provider = apiConfig.provider || process.env.AI_PROVIDER || 'local';
  const apiKey = apiConfig.apiKey || (provider === 'gemini' ? process.env.GEMINI_API_KEY : process.env.OPENAI_API_KEY);

  console.log(`[AI Engine] [Interpretation] Translating prompt via provider: ${provider}`);

  try {
    // 1. Ollama Integration (Local Server)
    if (provider === 'ollama') {
      const ollamaUrl = process.env.OLLAMA_API_URL || 'http://localhost:11434/api/generate';
      const model = apiConfig.model || 'phi3:latest';
      
      const response = await axios.post(ollamaUrl, {
        model: model,
        prompt: `${SYSTEM_PROMPT}\n\nUser Prompt: ${prompt}\n\nSQL:`,
        stream: false
      }, { timeout: 8000 });

      let sql = response.data.response.trim();
      sql = cleanSQL(sql);
      return { query: sql, source: `Ollama (${model})` };
    }

    // 2. Google Gemini Integration
    if (provider === 'gemini' && apiKey) {
      const gemModel = apiConfig.model || 'gemini-1.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${gemModel}:generateContent?key=${apiKey}`;
      
      const response = await axios.post(url, {
        contents: [{
          parts: [{ text: `${SYSTEM_PROMPT}\n\nUser Prompt: ${prompt}\n\nSQL:` }]
        }]
      }, { timeout: 8000 });

      let sql = response.data.candidates[0].content.parts[0].text.trim();
      sql = cleanSQL(sql);
      return { query: sql, source: `Gemini (${gemModel})` };
    }

    // 3. OpenAI Integration
    if (provider === 'openai' && apiKey) {
      const oaiModel = apiConfig.model || 'gpt-4o-mini';
      const url = 'https://api.openai.com/v1/chat/completions';
      
      const response = await axios.post(url, {
        model: oaiModel,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: prompt }
        ],
        temperature: 0.1
      }, {
        headers: { 'Authorization': `Bearer ${apiKey}` },
        timeout: 8000
      });

      let sql = response.data.choices[0].message.content.trim();
      sql = cleanSQL(sql);
      return { query: sql, source: `OpenAI (${oaiModel})` };
    }

  } catch (error) {
    console.warn(`[AI Engine] API Call failed: ${error.message}. Falling back to Rule Engine.`);
  }

  // Fallback to our customized offline natural language query parser
  const fallbackQuery = runSmartRuleEngine(prompt);
  return {
    query: fallbackQuery,
    source: 'Built-in Rule Engine (Offline Hybrid Mode)'
  };
}

/**
 * Cleans Markdown wrappers, spaces, and semicolons from the AI response.
 */
function cleanSQL(rawSql) {
  let clean = rawSql.replace(/```sql/gi, '');
  clean = clean.replace(/```/g, '');
  clean = clean.trim();
  
  // Ensure we don't accidentally do a blank query
  if (!clean) {
    clean = 'SELECT * FROM Customers;';
  }
  
  return clean;
}

module.exports = {
  translatePromptToSQL,
  runSmartRuleEngine
};
