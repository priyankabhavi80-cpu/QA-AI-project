import React from 'react';
import { Sparkles, Play, ShieldCheck, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

export default function WorkflowVisualizer({ workflow = [], sqlQuery, timeTaken, error }) {
  // If no query has been made yet, show a standby placeholder
  if (!workflow || workflow.length === 0) {
    return (
      <div className="glass-panel" style={{ padding: '1.25rem', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '0.8rem', textAlign: 'center', minHeight: '200px' }}>
        <RefreshCw size={36} className="text-muted" style={{ animation: 'spin 12s linear infinite', opacity: 0.3 }} />
        <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-secondary)' }}>MCP Execution Loop Standby</h4>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', maxWidth: '280px' }}>
          Enter a prompt in the chat. The execution engine will plot real-time tool workflows here.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-panel fade-in" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.8rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={20} style={{ color: 'hsl(var(--accent-emerald))' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>MCP Execution Loop</h3>
        </div>
        <span className="badge badge-emerald" style={{ fontSize: '0.7rem' }}>Fully Operational</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative' }}>
        {/* Step 1: AI Prompt Interpretation */}
        {(() => {
          const step = workflow[0] || { name: 'AI Prompt Interpretation', status: 'pending', desc: 'Translating...' };
          const isCompleted = step.status === 'completed';
          const isFailed = step.status === 'failed';
          
          return (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: isCompleted ? 'rgba(99, 102, 241, 0.15)' : isFailed ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255,255,255,0.05)',
                  border: `2px solid ${isCompleted ? 'hsl(var(--accent-indigo))' : isFailed ? 'hsl(var(--accent-red))' : 'var(--text-muted)'}`,
                  color: isCompleted ? 'hsl(var(--accent-indigo))' : isFailed ? 'hsl(var(--accent-red))' : 'var(--text-muted)'
                }}>
                  {isCompleted ? <CheckCircle2 size={16} /> : isFailed ? <AlertCircle size={16} /> : <Sparkles size={14} />}
                </div>
                <div style={{ width: '2px', flex: 1, background: 'rgba(255,255,255,0.08)', minHeight: '40px' }}></div>
              </div>
              
              <div style={{ flex: 1, paddingBottom: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>1. {step.name}</h4>
                  {isCompleted && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{step.durationMs}ms</span>}
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>{step.desc}</p>
                {isCompleted && step.output && (
                  <div style={{ marginTop: '0.5rem', background: '#0a0b10', padding: '0.5rem 0.8rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,255,255,0.03)' }}>
                    <code style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: '#38bdf8', wordBreak: 'break-all' }}>{step.output}</code>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* Step 2: Database Tool Execution */}
        {(() => {
          const step = workflow[1] || { name: 'Database Tool Execution', status: workflow[0]?.status === 'completed' ? 'pending' : 'idle', desc: 'Awaiting SQL query translation...' };
          const isCompleted = step.status === 'completed';
          const isFailed = step.status === 'failed';
          const isPending = step.status === 'pending';
          
          return (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: isCompleted ? 'rgba(16, 185, 129, 0.15)' : isFailed ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255,255,255,0.05)',
                  border: `2px solid ${isCompleted ? 'hsl(var(--accent-emerald))' : isFailed ? 'hsl(var(--accent-red))' : isPending ? 'hsl(var(--accent-indigo))' : 'var(--text-muted)'}`,
                  color: isCompleted ? 'hsl(var(--accent-emerald))' : isFailed ? 'hsl(var(--accent-red))' : isPending ? 'hsl(var(--accent-indigo))' : 'var(--text-muted)'
                }}>
                  {isCompleted ? <CheckCircle2 size={16} /> : isFailed ? <AlertCircle size={16} /> : <Play size={14} />}
                </div>
                <div style={{ width: '2px', flex: 1, background: 'rgba(255,255,255,0.08)', minHeight: '40px' }}></div>
              </div>
              
              <div style={{ flex: 1, paddingBottom: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: step.status === 'idle' ? 'var(--text-muted)' : 'var(--text-primary)' }}>2. {step.name}</h4>
                  {isCompleted && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{step.durationMs}ms</span>}
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>{step.desc}</p>
                {isCompleted && step.output && (
                  <span className="badge badge-emerald" style={{ marginTop: '0.4rem', fontSize: '0.65rem' }}>
                    {step.output}
                  </span>
                )}
              </div>
            </div>
          );
        })()}

        {/* Step 3: Response Returned */}
        {(() => {
          const step2Completed = workflow[1]?.status === 'completed';
          const isCompleted = step2Completed;
          
          return (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: isCompleted ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255,255,255,0.05)',
                  border: `2px solid ${isCompleted ? 'hsl(var(--accent-emerald))' : 'var(--text-muted)'}`,
                  color: isCompleted ? 'hsl(var(--accent-emerald))' : 'var(--text-muted)'
                }}>
                  <CheckCircle2 size={16} />
                </div>
              </div>
              
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: isCompleted ? 'var(--text-primary)' : 'var(--text-muted)' }}>3. Formatted Response Render</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                  {isCompleted ? 'Structured data successfully formatted into dynamic React tables.' : 'Awaiting tool execution completion...'}
                </p>
              </div>
            </div>
          );
        })()}
      </div>

      {error && (
        <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0.8rem', borderRadius: 'var(--radius-md)', marginTop: '0.5rem' }}>
          <AlertCircle size={16} style={{ color: 'hsl(var(--accent-red))', flexShrink: 0, marginTop: '0.1rem' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fca5a5' }}>Execution Fault</span>
            <span style={{ fontSize: '0.7rem', color: '#f87171', fontFamily: 'var(--font-mono)' }}>{error}</span>
          </div>
        </div>
      )}
    </div>
  );
}
