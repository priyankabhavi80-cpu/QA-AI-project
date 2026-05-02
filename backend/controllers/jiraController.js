const axios = require('axios');

exports.createIssue = async (req, res) => {
  try {
    const { summary, description } = req.body;

    if (!summary || !description) {
      return res.status(400).json({ error: "Summary and description are required" });
    }

    const jiraUrl = process.env.JIRA_URL;
    const jiraEmail = process.env.JIRA_EMAIL;
    const jiraToken = process.env.JIRA_API_TOKEN;
    const projectKey = process.env.JIRA_PROJECT_KEY;

    if (!jiraUrl || !jiraEmail || !jiraToken || !projectKey) {
      return res.status(500).json({ error: "Jira configuration is missing in backend .env" });
    }

    // Construct the auth header
    const auth = Buffer.from(`${jiraEmail}:${jiraToken}`).toString('base64');

    // Jira REST API v3 payload
    const payload = {
      fields: {
        project: {
          key: projectKey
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
                  text: description
                }
              ]
            }
          ]
        },
        issuetype: {
          name: "Bug"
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
    console.error("Error creating Jira issue:", error.response ? error.response.data : error.message);
    res.status(500).json({
      error: "Failed to create Jira issue",
      details: error.response ? error.response.data : error.message
    });
  }
};
