import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './index.css';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

function App() {
  const [activeTab, setActiveTab] = useState('test_cases');
  
  // Settings State
  const [showSettings, setShowSettings] = useState(false);
  const [apiKeys, setApiKeys] = useState({
    openai: '', gemini: '', grok: '',
    jiraDomain: '', jiraEmail: '', jiraToken: '', projectKey: 'SCRUM'
  });

  // State for Test Case Generation
  const [ticketId, setTicketId] = useState('');
  const [editableContent, setEditableContent] = useState('');
  const [selectedModel, setSelectedModel] = useState('ollama');
  const [modelName, setModelName] = useState('phi3:latest');
  const [generatedResult, setGeneratedResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  // State for Create Defect
  const [defectForm, setDefectForm] = useState({
    summary: '',
    description: '',
    steps: '',
    expected: '',
    actual: '',
    severity: 'Medium',
    priority: 'Medium'
  });
  const [isCreatingDefect, setIsCreatingDefect] = useState(false);

  useEffect(() => {
    const savedKeys = localStorage.getItem('qa_assistant_keys');
    if (savedKeys) setApiKeys(JSON.parse(savedKeys));
    const savedModel = localStorage.getItem('qa_assistant_model');
    if (savedModel) {
      const { provider, name } = JSON.parse(savedModel);
      setSelectedModel(provider);
      setModelName(name);
    }
  }, []);

  const saveSettings = () => {
    localStorage.setItem('qa_assistant_keys', JSON.stringify(apiKeys));
    localStorage.setItem('qa_assistant_model', JSON.stringify({ provider: selectedModel, name: modelName }));
    setShowSettings(false);
    alert('Settings Saved!');
  };

  const handleFetchJira = async () => {
    if (!ticketId) return;
    let parsedTicketId = ticketId.trim();
    const urlMatch = parsedTicketId.match(/([A-Z0-9]+-\d+)/i);
    if (urlMatch) { parsedTicketId = urlMatch[1]; setTicketId(parsedTicketId); }

    if (!apiKeys.jiraDomain || !apiKeys.jiraEmail || !apiKeys.jiraToken) {
      alert("Please configure Jira settings first!");
      setShowSettings(true);
      return;
    }

    setIsFetching(true);
    try {
      const response = await axios.get(`${BACKEND_URL}/api/jira/${parsedTicketId}`, {
        headers: {
          'x-jira-url': apiKeys.jiraDomain,
          'x-jira-email': apiKeys.jiraEmail,
          'x-jira-token': apiKeys.jiraToken
        }
      });
      const { title, description, acceptanceCriteria } = response.data;
      setEditableContent(`Title: ${title}\n\nDescription: ${description}\n\nAC: ${acceptanceCriteria}`);
    } catch (error) {
      alert(`Error: ${error.response?.data?.error || error.message}\nDetails: ${error.response?.data?.details || ""}`);
    } finally {
      setIsFetching(false);
    }
  };

  const handleGenerate = async () => {
    if (!editableContent) return;
    setIsLoading(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/api/generate`, {
        jiraContent: editableContent,
        selectedModel,
        modelName,
        apiKeys
      });
      setGeneratedResult(response.data.response);
    } catch (error) {
      alert(`Error: ${error.response?.data?.error || error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateDefect = async () => {
    if (!defectForm.summary) return alert("Summary is required");
    setIsCreatingDefect(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/api/jira/create-defect`, {
        ...defectForm,
        projectKey: apiKeys.projectKey
      }, {
        headers: {
          'x-jira-url': apiKeys.jiraDomain,
          'x-jira-email': apiKeys.jiraEmail,
          'x-jira-token': apiKeys.jiraToken
        }
      });
      alert(`Defect Created Successfully: ${response.data.issueKey}`);
      window.open(response.data.issueLink, '_blank');
    } catch (error) {
      alert(`Error: ${error.response?.data?.error || error.message}\nDetails: ${JSON.stringify(error.response?.data?.details || "")}`);
    } finally {
      setIsCreatingDefect(false);
    }
  };

  const handleAIGenerateDefect = async () => {
    setIsLoading(true);
    try {
      const prompt = `Generate a professional bug report based on the following context. 
      Return only a JSON object with fields: summary, description, steps, expected, actual, severity, priority.
      Context: ${generatedResult || editableContent || "A general bug in the application"}`;

      const response = await axios.post(`${BACKEND_URL}/api/generate`, {
        jiraContent: prompt,
        selectedModel,
        modelName,
        apiKeys
      });

      // Try to parse JSON from AI response
      const content = response.data.response;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        setDefectForm({ ...defectForm, ...parsed });
        setActiveTab('create_defect');
      } else {
        alert("AI generated a response but it wasn't in a clear format. Please check the chat history.");
      }
    } catch (error) {
      alert("AI Defect Generation failed: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container qa-assistant">
      <header>
        <div className="logo-group">
          <h1>QA AI Assistant</h1>
          <nav className="tabs">
            <button className={activeTab === 'test_cases' ? 'active' : ''} onClick={() => setActiveTab('test_cases')}>Test Cases</button>
            <button className={activeTab === 'create_defect' ? 'active' : ''} onClick={() => setActiveTab('create_defect')}>Create Defect</button>
          </nav>
        </div>
        <button className="settings-toggle" onClick={() => setShowSettings(true)}>⚙️ Settings</button>
      </header>

      <main className="qa-grid">
        {activeTab === 'test_cases' ? (
          <>
            <section className="input-section">
              <div className="card">
                <h3>Jira Story Details</h3>
                <div className="fetch-bar">
                  <input type="text" placeholder="Ticket ID (e.g., PROJ-123)" value={ticketId} onChange={(e) => setTicketId(e.target.value)} />
                  <button onClick={handleFetchJira} disabled={isFetching}>{isFetching ? 'Fetching...' : 'Fetch'}</button>
                </div>
                <div className="content-area">
                  <textarea value={editableContent} onChange={(e) => setEditableContent(e.target.value)} placeholder="Story details will appear here..." />
                </div>
                <div className="generation-controls">
                  <select value={selectedModel} onChange={(e) => setSelectedModel(e.target.value)}>
                    <option value="ollama">Ollama</option>
                    <option value="openai">OpenAI</option>
                    <option value="gemini">Gemini</option>
                    <option value="grok">Grok</option>
                  </select>
                  <button className="generate-btn" onClick={handleGenerate} disabled={isLoading || !editableContent}>Generate Tests</button>
                </div>
              </div>
            </section>
            <section className="output-section">
              <div className="card output-card">
                <h3>Generated Results</h3>
                <div className="result-viewer">
                  {generatedResult ? (
                    <div className="formatted-result">
                      {generatedResult.split('\n').map((l, i) => <p key={i}>{l}</p>)}
                      <div className="result-actions">
                        <button onClick={() => navigator.clipboard.writeText(generatedResult)}>📋 Copy</button>
                        <button className="secondary-btn" onClick={handleAIGenerateDefect}>🪲 AI Defect</button>
                      </div>
                    </div>
                  ) : <p className="placeholder">Test cases will appear here...</p>}
                </div>
              </div>
            </section>
          </>
        ) : (
          <section className="defect-section full-width">
            <div className="card">
              <h3>Create New Defect (Bug)</h3>
              <div className="defect-form">
                <div className="form-group">
                  <label>Summary:</label>
                  <input type="text" value={defectForm.summary} onChange={(e) => setDefectForm({...defectForm, summary: e.target.value})} placeholder="Short title of the bug" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Severity:</label>
                    <select value={defectForm.severity} onChange={(e) => setDefectForm({...defectForm, severity: e.target.value})}>
                      <option>Low</option><option>Medium</option><option>High</option><option>Critical</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Priority:</label>
                    <select value={defectForm.priority} onChange={(e) => setDefectForm({...defectForm, priority: e.target.value})}>
                      <option>Low</option><option>Medium</option><option>High</option><option>Highest</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Description:</label>
                  <textarea value={defectForm.description} onChange={(e) => setDefectForm({...defectForm, description: e.target.value})} placeholder="Detailed description..." />
                </div>
                <div className="form-group">
                  <label>Steps to Reproduce:</label>
                  <textarea value={defectForm.steps} onChange={(e) => setDefectForm({...defectForm, steps: e.target.value})} placeholder="1. Go to... 2. Click..." />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Expected Result:</label>
                    <textarea value={defectForm.expected} onChange={(e) => setDefectForm({...defectForm, expected: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Actual Result:</label>
                    <textarea value={defectForm.actual} onChange={(e) => setDefectForm({...defectForm, actual: e.target.value})} />
                  </div>
                </div>
                <button className="create-bug-btn" onClick={handleCreateDefect} disabled={isCreatingDefect}>
                  {isCreatingDefect ? 'Creating...' : 'Create Defect in Jira'}
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Settings</h2>
            <div className="settings-grid">
              <div className="field"><label>Jira Domain:</label><input type="text" value={apiKeys.jiraDomain} onChange={(e) => setApiKeys({...apiKeys, jiraDomain: e.target.value})} placeholder="https://domain.atlassian.net" /></div>
              <div className="field"><label>Email:</label><input type="text" value={apiKeys.jiraEmail} onChange={(e) => setApiKeys({...apiKeys, jiraEmail: e.target.value})} /></div>
              <div className="field"><label>API Token:</label><input type="password" value={apiKeys.jiraToken} onChange={(e) => setApiKeys({...apiKeys, jiraToken: e.target.value})} /></div>
              <div className="field"><label>Project Key:</label><input type="text" value={apiKeys.projectKey} onChange={(e) => setApiKeys({...apiKeys, projectKey: e.target.value})} /></div>
              <hr style={{border: '0.5px solid #334155', margin: '10px 0'}} />
              <div className="field"><label>Ollama Model:</label><input type="text" value={modelName} onChange={(e) => setModelName(e.target.value)} /></div>
              <div className="field"><label>OpenAI Key:</label><input type="password" value={apiKeys.openai} onChange={(e) => setApiKeys({...apiKeys, openai: e.target.value})} /></div>
            </div>
            <div className="modal-actions"><button onClick={() => setShowSettings(false)}>Cancel</button><button className="save-btn" onClick={saveSettings}>Save</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
