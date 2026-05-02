const axios = require('axios');

exports.fetchTicket = async (req, res) => {
  const { ticketId } = req.params;
  const jiraUrl = req.headers['x-jira-url'];
  const jiraEmail = req.headers['x-jira-email'];
  const jiraToken = req.headers['x-jira-token'];

  if (!jiraUrl || !jiraEmail || !jiraToken) {
    return res.status(400).json({ error: "Jira credentials missing. Please configure them in Settings ⚙️" });
  }

  try {
    const auth = Buffer.from(`${jiraEmail}:${jiraToken}`).toString('base64');
    const response = await axios.get(`${jiraUrl}/rest/api/3/issue/${ticketId}`, {
      headers: {
        'Authorization': `Basic ${auth}`,
        'Accept': 'application/json'
      }
    });

    const { summary, description } = response.data.fields;

    // description in v3 is ADF (Atlassian Document Format), we need to extract text
    const extractText = (content) => {
      if (!content) return "";
      return content.map(node => {
        if (node.text) return node.text;
        if (node.content) return extractText(node.content);
        return "";
      }).join(" ");
    };

    const descText = description ? extractText(description.content) : "No description provided.";
    
    // Attempt to find acceptance criteria (often a custom field or in the description)
    // For simplicity, we'll just return summary and description
    res.json({
      title: summary,
      description: descText,
      acceptanceCriteria: "Check description for details." // Custom field mapping varies by project
    });

  } catch (error) {
    console.error("Jira Fetch Error:", error.response?.data || error.message);
    res.status(500).json({ 
      error: "Failed to fetch Jira ticket", 
      details: error.response?.data?.errorMessages?.[0] || error.message 
    });
  }
};
