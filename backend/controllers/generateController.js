const axios = require('axios');

const QA_SYSTEM_PROMPT = "Act as QA Engineer. Generate test cases from below Jira story.\nInclude functional, negative, and boundary cases.\nKeep output clear and structured.\n\nStory Content:\n";

exports.generate = async (req, res) => {
  const { jiraContent, selectedModel, apiKeys, modelName } = req.body;

  if (!jiraContent) {
    return res.status(400).json({ error: "Jira content is required" });
  }

  const prompt = QA_SYSTEM_PROMPT + jiraContent;

  try {
    let responseText = "";

    switch (selectedModel) {
      case 'openai':
        if (!apiKeys?.openai) throw new Error("OpenAI API Key missing");
        const oaiRes = await axios.post('https://api.openai.com/v1/chat/completions', {
          model: modelName || "gpt-4",
          messages: [{ role: "user", content: prompt }]
        }, {
          headers: { 'Authorization': `Bearer ${apiKeys.openai}` }
        });
        responseText = oaiRes.data.choices[0].message.content;
        break;

      case 'gemini':
        if (!apiKeys?.gemini) throw new Error("Gemini API Key missing");
        const gemRes = await axios.post(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKeys.gemini}`, {
          contents: [{ parts: [{ text: prompt }] }]
        });
        responseText = gemRes.data.candidates[0].content.parts[0].text;
        break;

      case 'grok':
        if (!apiKeys?.grok) throw new Error("Grok API Key missing");
        // Assuming Grok follows OpenAI-compatible API
        const grokRes = await axios.post('https://api.x.ai/v1/chat/completions', {
          model: "grok-beta",
          messages: [{ role: "user", content: prompt }]
        }, {
          headers: { 'Authorization': `Bearer ${apiKeys.grok}` }
        });
        responseText = grokRes.data.choices[0].message.content;
        break;

      case 'ollama':
        const ollamaUrl = process.env.OLLAMA_API_URL || 'http://localhost:11434/api/generate';
        const ollRes = await axios.post(ollamaUrl, {
          model: modelName || process.env.DEFAULT_MODEL || "phi3:latest",
          prompt: prompt,
          stream: false
        });
        responseText = ollRes.data.response;
        break;

      default:
        return res.status(400).json({ error: "Invalid model selected" });
    }

    res.json({ response: responseText });

  } catch (error) {
    console.error("Generation Error:", error.response?.data || error.message);
    res.status(500).json({ 
      error: `Failed to generate response using ${selectedModel}`, 
      details: error.response?.data?.error?.message || error.message 
    });
  }
};
