import React, { useState } from 'react';
import './TestRunner.css';

const TestRunner = () => {
  const [suite, setSuite] = useState('');
  const [testFile, setTestFile] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleRunTest = async () => {
    setLoading(true);
    setResult(null);

    const payload = {};
    if (suite) payload.suite = suite;
    if (testFile) payload.file = testFile;

    try {
      const response = await fetch('http://localhost:5000/api/run-tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      setResult(data);
    } catch (error) {
      setResult({ status: 'Error', log: 'Failed to connect to the backend execution server.' });
    }

    setLoading(false);
  };

  return (
    <div className="test-runner-container">
      <h2>Execute Playwright Tests</h2>
      <div className="controls">
        <div className="control-group">
          <label>Select Suite:</label>
          <select value={suite} onChange={(e) => { setSuite(e.target.value); setTestFile(''); }}>
            <option value="">-- All --</option>
            <option value="smoke">Smoke</option>
            <option value="sanity">Sanity</option>
            <option value="regression">Regression</option>
          </select>
        </div>
        
        <div className="control-group">
          <label>Or Run Specific File:</label>
          <input 
            type="text" 
            placeholder="e.g. tests/login.spec.js" 
            value={testFile} 
            onChange={(e) => { setTestFile(e.target.value); setSuite(''); }}
          />
        </div>

        <button 
          className="run-btn" 
          onClick={handleRunTest} 
          disabled={loading}
        >
          {loading ? 'Running...' : 'Run Tests'}
        </button>
      </div>

      {result && (
        <div className={`results ${result.status.toLowerCase()}`}>
          <h3>Execution Status: <span className={result.status.toLowerCase()}>{result.status}</span></h3>
          {result.startTime && <p><strong>Start Time:</strong> {new Date(result.startTime).toLocaleString()}</p>}
          {result.endTime && <p><strong>End Time:</strong> {new Date(result.endTime).toLocaleString()}</p>}
          {result.reportUrl && (
            <p><strong>Report:</strong> <a href={result.reportUrl} target="_blank" rel="noopener noreferrer">View HTML Report</a></p>
          )}
          <div className="logs">
            <h4>Execution Logs:</h4>
            <pre>{result.log}</pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestRunner;
