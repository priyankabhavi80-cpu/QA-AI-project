import React, { useState, useEffect } from 'react';
import { Database, Settings, RefreshCw, Cpu, Server, CheckCircle2, AlertCircle, HelpCircle } from 'lucide-react';

import SchemaViewer from './components/SchemaViewer';
import ChatInterface from './components/ChatInterface';
import WorkflowVisualizer from './components/WorkflowVisualizer';

export default function App() {
  // DB status check
  const [dbStatus, setDbStatus] = useState({ checked: false, online: false, message: 'Checking server connection...' });
  
  // Chat States
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeWorkflow, setActiveWorkflow] = useState([]);
  
  // Setting States
  const [showSettings, setShowSettings] = useState(false);
  const [apiConfig, setApiConfig] = useState({
    provider: 'local', // 'local' = Smart offline rule parser fallback
    model: '',
    apiKey: ''
  });

  // Verify connection pool status on mounting
  const verifyDatabaseConnection = async () => {
    setDbStatus({ checked: false, online: false, message: 'Pinging MySQL connection pool...' });
    try {
      const res = await fetch('/api/status');
      if (res.ok) {
        const data = await res.json();
        setDbStatus({ checked: true, online: true, message: data.message });
      } else {
        const err = await res.json();
        setDbStatus({ checked: true, online: false, message: err.message || 'Database link offline.' });
      }
    } catch (error) {
      setDbStatus({
        checked: true,
        online: false,
        message: 'Could not contact Node server. Verify server is running on port 5001.'
      });
    }
  };

  useEffect(() => {
    verifyDatabaseConnection();
  }, []);

  const handleSendMessage = async (textToSend = inputValue) => {
    if (!textToSend.trim()) return;

    // Append User Prompt to Chat
    const userMsg = { role: 'user', content: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);
    
    // Reset workflow visualizer step states
    setActiveWorkflow([
      { step: 1, name: 'AI Prompt Interpretation', status: 'pending', desc: 'Translating text query into optimized SQL...' }
    ]);

    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          apiConfig: apiConfig
        })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        // Successful MCP tool loop run
        setMessages(prev => [...prev, {
          role: 'assistant',
          success: true,
          sql: data.sql,
          source: data.source,
          isMutation: data.isMutation,
          message: data.message,
          data: data.data
        }]);
        setActiveWorkflow(data.workflow);
      } else {
        // Compilation/DB syntax error
        setMessages(prev => [...prev, {
          role: 'assistant',
          success: false,
          sql: data.sql,
          error: data.error || 'Unknown workflow error occurred.'
        }]);
        setActiveWorkflow(data.workflow || [
          { step: 1, name: 'AI Prompt Interpretation', status: 'completed', desc: 'Analyzed prompt.' },
          { step: 2, name: 'Database Tool Execution', status: 'failed', desc: data.error || 'SQL run timed out.' }
        ]);
      }
    } catch (err) {
      // Backend crash/port drop
      setMessages(prev => [...prev, {
        role: 'assistant',
        success: false,
        error: `Network failure contacting backend: ${err.message}`
      }]);
      setActiveWorkflow([
        { step: 1, name: 'AI Prompt Interpretation', status: 'failed', desc: 'Network link disrupted.' }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectSuggested = (text) => {
    handleSendMessage(text);
  };

  return (
    <div className="app-container">
      
      {/* 1. Page Header Panel */}
      <header className="glass-panel app-header">
        <div className="app-logo">
          <Database size={24} style={{ filter: 'drop-shadow(0 0 8px rgba(99, 102, 241, 0.6))' }} />
          <span>QueryMind <span style={{ fontSize: '0.85rem', fontWeight: 'normal', color: 'var(--text-muted)' }}>AI-Database</span></span>
        </div>

        {/* Database Status Alert Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          <div
            onClick={verifyDatabaseConnection}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              cursor: 'pointer',
              padding: '0.3rem 0.6rem',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--glass-border)',
              transition: 'background 0.2s'
            }}
            title="Refresh database pool test status"
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
          >
            {dbStatus.online ? (
              <span className="badge badge-emerald pulse-emerald">
                <CheckCircle2 size={12} /> db_connected
              </span>
            ) : (
              <span className="badge badge-muted" style={{ color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.2)', background: 'rgba(239, 68, 68, 0.05)' }}>
                <AlertCircle size={12} /> db_disconnected
              </span>
            )}
            <RefreshCw size={11} style={{ color: 'var(--text-secondary)' }} />
          </div>

          {/* Settings Panel Button */}
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="btn btn-secondary"
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', display: 'flex', gap: '0.3rem' }}
          >
            <Settings size={14} style={{ transform: showSettings ? 'rotate(45deg)' : 'none', transition: 'transform 0.3s' }} />
            AI Configuration
          </button>
        </div>
      </header>

      {/* Settings Panel Drawer */}
      {showSettings && (
        <div className="glass-panel fade-in" style={{ padding: '1.25rem', border: '1px solid rgba(99, 102, 241, 0.25)', background: 'rgba(15, 17, 28, 0.95)', display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '1.5rem' }}>
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'hsl(var(--accent-indigo))', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Cpu size={15} /> AI Language Model Configuration
            </h4>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.4rem', lineHeight: 1.4 }}>
              Define the query translator provider. When selecting Google Gemini, OpenAI, or Ollama, queries use generative AI prompt handling. If set to Offline Mode, the built-in query-translator handles queries locally.
            </p>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>AI Translator Provider</label>
              <select
                value={apiConfig.provider}
                onChange={(e) => setApiConfig({ ...apiConfig, provider: e.target.value, apiKey: '' })}
                style={{ background: 'var(--bg-primary)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', outline: 'none', fontSize: '0.8rem' }}
              >
                <option value="local">Offline Mode (Built-in Rule Engine)</option>
                <option value="gemini">Google Gemini API</option>
                <option value="openai">OpenAI API</option>
                <option value="ollama">Ollama (Local LLM)</option>
              </select>
            </div>

            {apiConfig.provider !== 'local' && apiConfig.provider !== 'ollama' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }} className="fade-in">
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Bearer API Key</label>
                <input
                  type="password"
                  placeholder="Paste bearer api token here..."
                  value={apiConfig.apiKey}
                  onChange={(e) => setApiConfig({ ...apiConfig, apiKey: e.target.value })}
                  style={{ background: 'var(--bg-primary)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', outline: 'none', fontSize: '0.8rem' }}
                />
              </div>
            )}

            {apiConfig.provider === 'ollama' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }} className="fade-in">
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Ollama Model</label>
                <input
                  type="text"
                  placeholder="e.g. phi3:latest or llama3"
                  value={apiConfig.model}
                  onChange={(e) => setApiConfig({ ...apiConfig, model: e.target.value })}
                  style={{ background: 'var(--bg-primary)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', outline: 'none', fontSize: '0.8rem' }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* DB Link Disrupted Notice Banner */}
      {!dbStatus.online && dbStatus.checked && (
        <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0.8rem 1.2rem', borderRadius: 'var(--radius-md)', alignItems: 'center' }}>
          <AlertCircle size={16} style={{ color: 'hsl(var(--accent-red))' }} />
          <span style={{ fontSize: '0.78rem', color: '#fca5a5' }}>
            <strong>Local DB Alert:</strong> {dbStatus.message}. Verify that Node is running via <code>npm run dev</code> inside <code>backend/</code>, and that local MySQL is running on port 3306 with database <code>ai_demo</code>.
          </span>
        </div>
      )}

      {/* 2. Main Workspace Layout */}
      <main className="app-main">
        {/* Left Side Catalog Sidebar */}
        <aside className="sidebar">
          <SchemaViewer />
        </aside>

        {/* Right Chat and Flow Panel */}
        <section className="content-area" style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem', height: '100%', overflow: 'hidden' }}>
          {/* Chat Window */}
          <ChatInterface
            messages={messages}
            inputValue={inputValue}
            setInputValue={setInputValue}
            onSend={handleSendMessage}
            isLoading={isLoading}
            onSelectSuggested={handleSelectSuggested}
          />
          
          {/* Right Workflow Steps Display */}
          <WorkflowVisualizer
            workflow={activeWorkflow}
            error={messages[messages.length - 1]?.success === false ? messages[messages.length - 1]?.error : null}
          />
        </section>
      </main>
    </div>
  );
}
