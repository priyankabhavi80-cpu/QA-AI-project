import React from 'react';
import TestRunner from './components/TestRunner';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>QA Automation Dashboard</h1>
      </header>
      <main>
        <TestRunner />
      </main>
    </div>
  );
}

export default App;
