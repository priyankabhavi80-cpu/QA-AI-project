import React, { useRef, useEffect } from 'react';
import { Send, Terminal, Database, Copy, Check, MessageSquare, AlertCircle, RefreshCw } from 'lucide-react';

const SUGGESTED_PROMPTS = [
  { text: 'Show all customers', type: 'select' },
  { text: 'Show all orders for Alice Smith', type: 'join' },
  { text: 'Show users above age 30', type: 'select_filter' },
  { text: 'Add new customer named Marcus Vance from Miami, age 32', type: 'insert' },
  { text: 'Update customer Bob Jones to city Chicago', type: 'update' }
];

export default function ChatInterface({ messages = [], inputValue, setInputValue, onSend, isLoading, onSelectSuggested }) {
  const chatEndRef = useRef(null);

  // Scroll to bottom whenever messages list grows
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSend();
  };

  const handleCopySQL = (sqlText, e) => {
    navigator.clipboard.writeText(sqlText);
    const target = e.currentTarget;
    const originalContent = target.innerHTML;
    target.innerHTML = `<span style="color: #34d399; display: flex; align-items: center; gap: 2px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Copied!</span>`;
    setTimeout(() => {
      target.innerHTML = originalContent;
    }, 2000);
  };

  return (
    <div className="glass-panel" style={{ height: '100%', display: 'grid', gridTemplateRows: '1fr auto', overflow: 'hidden', padding: '1.25rem', gap: '1rem' }}>
      
      {/* Messages Scroll Area */}
      <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.2rem', paddingRight: '0.4rem' }}>
        {messages.length === 0 ? (
          <div style={{ display: 'flex', flex: 1, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)', textAlign: 'center', minHeight: '300px' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.08)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', border: '1px dashed rgba(99,102,241,0.2)' }}>
              <MessageSquare size={28} style={{ color: 'hsl(var(--accent-indigo))' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                AI Database Query Assistant
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: '360px', lineHeight: 1.4 }}>
                Ask standard English prompts. The AI will immediately interpret it, execute the SQL query on MySQL, and return a dynamic table.
              </p>
            </div>
            
            {/* Suggested Prompts Block */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', maxWidth: '500px', marginTop: '1rem' }}>
              {SUGGESTED_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelectSuggested(prompt.text)}
                  style={{
                    padding: '0.4rem 0.8rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--glass-border)',
                    background: 'rgba(255,255,255,0.03)',
                    color: 'var(--text-secondary)',
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    fontWeight: 500
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(99, 102, 241, 0.12)';
                    e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.3)';
                    e.currentTarget.style.color = '#a5b4fc';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                    e.currentTarget.style.borderColor = 'var(--glass-border)';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }}
                >
                  {prompt.text}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div key={index} className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '90%', width: msg.role === 'user' ? 'auto' : '100%' }}>
              
              {/* User Bubble */}
              {msg.role === 'user' ? (
                <div style={{
                  background: 'linear-gradient(135deg, hsl(var(--accent-indigo)) 0%, hsl(var(--accent-purple)) 100%)',
                  color: 'white',
                  padding: '0.8rem 1.2rem',
                  borderRadius: 'var(--radius-lg) var(--radius-lg) 2px var(--radius-lg)',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  boxShadow: '0 4px 10px rgba(99, 102, 241, 0.25)',
                  alignSelf: 'flex-end'
                }}>
                  {msg.content}
                </div>
              ) : (
                /* Assistant Reply Block */
                <div className="glass-panel" style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  borderColor: 'rgba(255, 255, 255, 0.04)',
                  padding: '1rem',
                  borderRadius: 'var(--radius-lg) var(--radius-lg) var(--radius-lg) 2px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.8rem',
                  width: '100%'
                }}>
                  
                  {/* Status Banner */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: msg.success ? '#34d399' : '#f87171' }}>
                        {msg.success ? '✓ Tools Executed Successfully' : '✗ Execution Failed'}
                      </span>
                    </div>
                    {msg.source && (
                      <span className="badge badge-indigo" style={{ fontSize: '0.65rem' }}>{msg.source}</span>
                    )}
                  </div>

                  {/* Generated SQL query */}
                  {msg.sql && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                          <Terminal size={12} /> Generated SQL Query
                        </span>
                        <button
                          onClick={(e) => handleCopySQL(msg.sql, e)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-muted)',
                            cursor: 'pointer',
                            fontSize: '0.7rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '2px'
                          }}
                        >
                          <Copy size={11} /> Copy
                        </button>
                      </div>
                      <pre className="sql-block">
                        {msg.sql}
                      </pre>
                    </div>
                  )}

                  {/* Results Table or message confirmation */}
                  {msg.success ? (
                    msg.isMutation ? (
                      <div style={{ background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.15)', padding: '0.8rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Database size={16} style={{ color: 'hsl(var(--accent-emerald))' }} />
                        <span style={{ fontSize: '0.8rem', color: '#a7f3d0' }}>{msg.message}</span>
                      </div>
                    ) : Array.isArray(msg.data) && msg.data.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                          Database Result ({msg.data.length} row(s))
                        </span>
                        <div style={{ overflowX: 'auto', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.05)', background: '#090a0f' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'left' }}>
                            <thead>
                              <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                                {Object.keys(msg.data[0]).map((colHeader) => (
                                  <th key={colHeader} style={{ padding: '0.6rem 0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.05em' }}>
                                    {colHeader}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {msg.data.map((row, rowIdx) => (
                                <tr
                                  key={rowIdx}
                                  style={{ borderBottom: rowIdx === msg.data.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.03)' }}
                                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'}
                                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                  {Object.values(row).map((val, cellIdx) => (
                                    <td key={cellIdx} style={{ padding: '0.6rem 0.8rem', color: 'var(--text-primary)', fontFamily: typeof val === 'number' ? 'var(--font-mono)' : 'inherit' }}>
                                      {val === null ? <em style={{ color: 'var(--text-muted)' }}>NULL</em> : String(val)}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : (
                      <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '0.8rem', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                        {msg.message}
                      </div>
                    )
                  ) : (
                    /* Display SQL compilation or execution error */
                    <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(239, 68, 68, 0.06)', border: '1px solid rgba(239, 68, 68, 0.15)', padding: '0.8rem', borderRadius: 'var(--radius-md)' }}>
                      <AlertCircle size={16} style={{ color: 'hsl(var(--accent-red))', flexShrink: 0 }} />
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fca5a5' }}>Execution Error</span>
                        <span style={{ fontSize: '0.75rem', color: '#f87171' }}>{msg.error}</span>
                      </div>
                    </div>
                  )}

                </div>
              )}
            </div>
          ))
        )}

        {/* Loading Spinner Bubble */}
        {isLoading && (
          <div className="glass-panel fade-in" style={{
            alignSelf: 'flex-start',
            background: 'rgba(255, 255, 255, 0.02)',
            borderColor: 'rgba(255, 255, 255, 0.04)',
            padding: '1rem',
            borderRadius: 'var(--radius-lg) var(--radius-lg) var(--radius-lg) 2px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            width: '200px'
          }}>
            <RefreshCw size={14} style={{ animation: 'spin 1.5s linear infinite', color: 'hsl(var(--accent-indigo))' }} />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>AI compiling SQL query...</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Form Bar */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask something, e.g. 'Show all customers from Chicago' or 'Show all orders'..."
          disabled={isLoading}
          style={{
            flex: 1,
            background: 'rgba(0, 0, 0, 0.25)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-md)',
            padding: '0.8rem 1rem',
            color: 'var(--text-primary)',
            fontSize: '0.85rem',
            outline: 'none',
            fontFamily: 'var(--font-sans)',
            transition: 'all 0.2s ease'
          }}
          onFocus={(e) => e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.4)'}
          onBlur={(e) => e.currentTarget.style.borderColor = 'var(--glass-border)'}
        />
        <button
          type="submit"
          disabled={isLoading || !inputValue.trim()}
          className="btn btn-primary"
          style={{ width: '42px', height: '42px', padding: 0 }}
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
