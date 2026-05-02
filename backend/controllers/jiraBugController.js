const axios = require('axios');

exports.createBug = async (req, res) => {
  try {
    const { summary, description, steps, expected, actual, severity, priority, projectKey } = req.body;
    
    const jiraUrl = req.headers['x-jira-url'];
    const jiraEmail = req.headers['x-jira-email'];
    const jiraToken = req.headers['x-jira-token'];

    if (!jiraUrl || !jiraEmail || !jiraToken) {
      return res.status(400).json({ error: "Jira credentials missing. Please configure them in Settings ⚙️" });
    }

    const auth = Buffer.from(`${jiraEmail}:${jiraToken}`).toString('base64');

    // Combine fields into a structured description for ADF (Atlassian Document Format)
    const fullDescription = `
*Description:* ${description || 'N/A'}

*Steps to Reproduce:*
${steps || 'N/A'}

*Expected Result:* ${expected || 'N/A'}
*Actual Result:* ${actual || 'N/A'}

*Severity:* ${severity || 'Medium'}
*Priority:* ${priority || 'Medium'}
    `.trim();

    const payload = {
      fields: {
        project: {
          key: projectKey || "SCRUM" // Default or provided
        },
        summary: summary,
        description: {
          type: "doc",
          version: 1,
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: fullDescription
                }
              ]
            }
          ]
        },
        issuetype: {
          name: "Bug"
        },
        // Priority can be a custom field or standard depending on Jira setup
        priority: {
          name: priority || "Medium"
        }
      }
    };

    const response = await axios.post(`${jiraUrl}/rest/api/3/issue`, payload, {
      headers: {
        'Authorization': `Basic ${auth}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });

    res.json({
      success: true,
      issueKey: response.data.key,
      issueLink: `${jiraUrl}/browse/${response.data.key}`
    });

  } catch (error) {
    console.error("Jira Create Bug Error:", error.response?.data || error.message);
    res.status(500).json({ 
      error: "Failed to create Jira defect", 
      details: error.response?.data?.errors || error.response?.data?.errorMessages?.[0] || error.message 
    });
  }
};
