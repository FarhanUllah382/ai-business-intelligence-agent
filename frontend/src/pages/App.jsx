import React, { useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import toast, { Toaster } from 'react-hot-toast';
import { startAnalysis } from '../utils/api';
import { useJobPoller } from '../hooks/useJobPoller';
import AgentPipeline from '../components/AgentPipeline';
import MetricsDashboard from '../components/MetricsDashboard';

const REPORT_TYPES = [
  { value: 'company', label: '🏢 Company Intelligence' },
  { value: 'market', label: '📈 Market Analysis' },
  { value: 'technology', label: '💡 Technology Assessment' },
  { value: 'competitor', label: '🎯 Competitor Intelligence' },
  { value: 'custom', label: '⚙️ Custom Analysis' },
];

const LLM_PROVIDERS = [
  { value: 'openai', label: '🟢 OpenAI GPT-4o' },
  { value: 'anthropic', label: '🟣 Anthropic Claude' },
];

const EXAMPLES = [
  'OpenAI company analysis',
  'Electric vehicle market 2024',
  'LangChain vs LlamaIndex comparison',
  'Nvidia competitive landscape',
  'Generative AI startup ecosystem',
];

export default function App() {
  const [query, setQuery] = useState('');
  const [reportType, setReportType] = useState('company');
  const [llmProvider, setLlmProvider] = useState('openai');
  const [maxResults, setMaxResults] = useState(5);
  const [jobId, setJobId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('report');

  const { status, result, error, isPolling } = useJobPoller(jobId);

  const handleSubmit = useCallback(async () => {
    if (!query.trim()) {
      toast.error('Please enter a query');
      return;
    }
    setIsSubmitting(true);
    setJobId(null);
    setActiveTab('report');

    try {
      const response = await startAnalysis({
        query: query.trim(),
        report_type: reportType,
        llm_provider: llmProvider,
        max_search_results: maxResults,
        include_sentiment: true,
        include_competitors: true,
      });
      setJobId(response.job_id);
      toast.success('Analysis started! 5 AI agents are working...');
    } catch (err) {
      toast.error(err.message || 'Failed to start analysis');
    } finally {
      setIsSubmitting(false);
    }
  }, [query, reportType, llmProvider, maxResults]);

  const isRunning = status?.status === 'running' || status?.status === 'pending';
  const isCompleted = status?.status === 'completed' && result;
  const isFailed = status?.status === 'failed' || error;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Toaster position="top-right" toastOptions={{
        style: { background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border)' }
      }} />

      {/* Header */}
      <header style={{
        borderBottom: '1px solid var(--border)',
        padding: '0 32px',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'rgba(10,15,30,0.95)',
        backdropFilter: 'blur(12px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '36px', height: '36px',
            background: 'var(--gradient-primary)',
            borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '18px',
          }}>🧠</div>
          <div>
            <div style={{ fontSize: '15px', fontWeight: '700', letterSpacing: '-0.3px' }}>
              AI Intelligence Agent
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              CrewAI + LangGraph Multi-Agent System
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <span className="badge badge-blue">5 Agents</span>
          <span className="badge badge-purple">LangGraph</span>
          <span className="badge badge-green">CrewAI</span>
        </div>
      </header>

      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '420px 1fr', gap: '24px', alignItems: 'start' }}>

          {/* Left Panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'sticky', top: '88px' }}>

            {/* Query Input Card */}
            <div className="card">
              <h2 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '4px' }}>
                New Analysis
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
                Enter any company, market, or topic to generate a comprehensive intelligence report.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Query */}
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '6px', display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Query
                  </label>
                  <textarea
                    className="input"
                    rows={3}
                    placeholder="e.g. OpenAI company analysis, EV market trends..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    style={{ resize: 'none', fontSize: '14px' }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.ctrlKey) handleSubmit();
                    }}
                  />
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Ctrl+Enter to submit
                  </div>
                </div>

                {/* Report Type */}
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '6px', display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Report Type
                  </label>
                  <select className="input" value={reportType} onChange={(e) => setReportType(e.target.value)}>
                    {REPORT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>

                {/* LLM Provider */}
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '6px', display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    LLM Provider
                  </label>
                  <select className="input" value={llmProvider} onChange={(e) => setLlmProvider(e.target.value)}>
                    {LLM_PROVIDERS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                  </select>
                </div>

                {/* Max Results */}
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '6px', display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Search Depth: {maxResults} results
                  </label>
                  <input
                    type="range" min={3} max={15} value={maxResults}
                    onChange={(e) => setMaxResults(Number(e.target.value))}
                    style={{ width: '100%', accentColor: 'var(--accent-blue)' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    <span>Fast (3)</span><span>Deep (15)</span>
                  </div>
                </div>

                <button
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center', padding: '14px' }}
                  onClick={handleSubmit}
                  disabled={isSubmitting || isRunning}
                >
                  {isSubmitting || isRunning ? (
                    <>
                      <span style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                      Analyzing...
                    </>
                  ) : (
                    <>🚀 Run Analysis</>
                  )}
                </button>
              </div>
            </div>

            {/* Examples */}
            <div className="card">
              <h3 style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Try These Examples
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {EXAMPLES.map(ex => (
                  <button
                    key={ex}
                    onClick={() => setQuery(ex)}
                    style={{
                      background: 'none',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      padding: '8px 12px',
                      color: 'var(--text-secondary)',
                      fontSize: '12px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s',
                    }}
                    onMouseOver={(e) => { e.target.style.borderColor = 'var(--accent-blue)'; e.target.style.color = 'var(--text-primary)'; }}
                    onMouseOut={(e) => { e.target.style.borderColor = 'var(--border)'; e.target.style.color = 'var(--text-secondary)'; }}
                  >
                    ↗ {ex}
                  </button>
                ))}
              </div>
            </div>

            {/* Agent Pipeline */}
            {(jobId && status) && (
              <div className="card">
                <h3 style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', marginBottom: '0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Agent Pipeline
                </h3>

                {/* Progress bar */}
                <div style={{ marginTop: '12px', marginBottom: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px' }}>
                    <span>{status.message || 'Processing...'}</span>
                    <span>{status.progress}%</span>
                  </div>
                  <div style={{ height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${status.progress}%`,
                      background: 'var(--gradient-primary)',
                      borderRadius: '2px',
                      transition: 'width 0.5s ease',
                    }} />
                  </div>
                </div>

                <AgentPipeline status={status} />
              </div>
            )}
          </div>

          {/* Right Panel */}
          <div style={{ minHeight: '600px' }}>
            {!jobId && (
              <div style={{
                height: '500px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '16px',
                color: 'var(--text-muted)',
              }}>
                <div style={{ fontSize: '64px' }}>🧠</div>
                <div style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-secondary)' }}>
                  Multi-Agent Intelligence System
                </div>
                <div style={{ fontSize: '14px', textAlign: 'center', maxWidth: '400px', lineHeight: '1.7' }}>
                  Enter a query on the left to activate 5 specialized AI agents that will research, analyze,
                  write, review, and format a comprehensive intelligence report.
                </div>
                <div style={{ display: 'flex', gap: '12px', marginTop: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                  {['🔍 Research', '📊 Analyze', '✍️ Write', '🔎 Review', '⚡ Format'].map(a => (
                    <span key={a} className="badge badge-blue">{a}</span>
                  ))}
                </div>
              </div>
            )}

            {jobId && (
              <div>
                {/* Tabs */}
                {isCompleted && (
                  <div style={{ display: 'flex', gap: '4px', marginBottom: '20px', background: 'var(--bg-card)', padding: '4px', borderRadius: '10px', border: '1px solid var(--border)', width: 'fit-content' }}>
                    {[
                      { id: 'report', label: '📄 Report' },
                      { id: 'metrics', label: '📊 Metrics' },
                      { id: 'summary', label: '⚡ Summary' },
                    ].map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        style={{
                          padding: '8px 20px',
                          borderRadius: '8px',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '13px',
                          fontWeight: '600',
                          background: activeTab === tab.id ? 'var(--gradient-primary)' : 'transparent',
                          color: activeTab === tab.id ? 'white' : 'var(--text-muted)',
                          transition: 'all 0.2s',
                        }}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                )}

                {/* Loading State */}
                {isRunning && (
                  <div className="card" style={{ padding: '48px', textAlign: 'center' }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚡</div>
                    <div style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>
                      Agents at Work
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
                      {status?.current_agent || 'Initializing...'} is processing your query
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      This typically takes 2-4 minutes depending on query complexity
                    </div>
                  </div>
                )}

                {/* Error State */}
                {isFailed && (
                  <div className="card" style={{ borderColor: 'rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.05)' }}>
                    <div style={{ fontSize: '24px', marginBottom: '8px' }}>❌</div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#fca5a5', marginBottom: '4px' }}>
                      Analysis Failed
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                      {error || status?.message || 'An unexpected error occurred'}
                    </div>
                  </div>
                )}

                {/* Report Tab */}
                {isCompleted && activeTab === 'report' && (
                  <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                      <div>
                        <h2 style={{ fontSize: '18px', fontWeight: '700' }}>Intelligence Report</h2>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {result.query} • {new Date(result.completed_at).toLocaleString()}
                        </div>
                      </div>
                      <button
                        className="btn btn-secondary"
                        onClick={() => {
                          const blob = new Blob([result.final_report], { type: 'text/markdown' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `${result.query.replace(/\s+/g, '-')}-report.md`;
                          a.click();
                          toast.success('Report downloaded!');
                        }}
                        style={{ fontSize: '13px', padding: '8px 16px' }}
                      >
                        ⬇ Download
                      </button>
                    </div>
                    <div className="markdown-content" style={{ maxHeight: '700px', overflowY: 'auto', paddingRight: '8px' }}>
                      <ReactMarkdown>{result.final_report}</ReactMarkdown>
                    </div>
                  </div>
                )}

                {/* Metrics Tab */}
                {isCompleted && activeTab === 'metrics' && (
                  <MetricsDashboard result={result} />
                )}

                {/* Summary Tab */}
                {isCompleted && activeTab === 'summary' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div className="card" style={{ borderLeft: '3px solid var(--accent-blue)' }}>
                      <h3 style={{ fontSize: '13px', color: 'var(--accent-blue-light)', fontWeight: '600', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Executive Summary
                      </h3>
                      <p style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
                        {result.executive_summary || 'No summary available.'}
                      </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                      <div className="card" style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '32px', fontWeight: '800', color: '#10b981' }}>
                          {result.sentiment_score?.toFixed(1) ?? '--'}/10
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Sentiment</div>
                      </div>
                      <div className="card" style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '32px', fontWeight: '800', color: '#3b82f6' }}>
                          {result.confidence_score?.toFixed(0) ?? '--'}%
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Confidence</div>
                      </div>
                      <div className="card" style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '32px', fontWeight: '800', color: '#f59e0b' }}>
                          {result.agent_results?.length ?? 0}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Agents Used</div>
                      </div>
                    </div>

                    {result.key_insights?.length > 0 && (
                      <div className="card">
                        <h3 style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          Key Insights
                        </h3>
                        {result.key_insights.map((insight, i) => (
                          <div key={i} style={{
                            display: 'flex', gap: '12px', padding: '10px 0',
                            borderBottom: i < result.key_insights.length - 1 ? '1px solid var(--border)' : 'none'
                          }}>
                            <span style={{ color: 'var(--accent-blue)', fontWeight: '700', minWidth: '20px' }}>{i + 1}.</span>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{insight}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
