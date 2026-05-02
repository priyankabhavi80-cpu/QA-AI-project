const axios = require('axios');
const templates = require('../utils/templates');

exports.handleChat = async (req, res) => {
  try {
    const { prompt, taskType, model } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const type = taskType || 'chat';
    const template = templates[type] || templates.chat;
    const formattedPrompt = template.replace('{user_input}', prompt);

    const targetModel = model || process.env.DEFAULT_MODEL || 'llama3';
    const ollamaUrl = process.env.OLLAMA_API_URL || 'http://localhost:11434/api/generate';

    const response = await axios.post(ollamaUrl, {
      model: targetModel,
      prompt: formattedPrompt,
      stream: false
    });

    res.json({
      response: response.data.response,
      model: targetModel,
      taskType: type
    });
  } catch (error) {
    console.error("Error communicating with Ollama:", error.message);
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({
        error: "Ollama is not running. Please start Ollama locally.",
        details: error.message
      });
    }
    res.status(500).json({
      error: "Failed to generate response",
      details: error.message
    });
  }
};
