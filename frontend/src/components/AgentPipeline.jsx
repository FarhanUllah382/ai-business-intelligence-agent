import React from 'react';

const AGENTS = [
  { name: 'Research Specialist', icon: '🔍', desc: 'Gathering data from web sources' },
  { name: 'Business Analyst', icon: '📊', desc: 'Analyzing patterns and insights' },
  { name: 'Report Writer', icon: '✍️', desc: 'Drafting intelligence report' },
  { name: 'Quality Reviewer', icon: '🔎', desc: 'Reviewing and improving report' },
  { name: 'Formatter', icon: '⚡', desc: 'Structuring final output' },
];

function getAgentStatus(agentName, agentResults, currentAgent, overallStatus) {
  const result = agentResults?.find(r => r.agent_name === agentName);
  if (result) return result.status === 'completed' ? 'completed' : 'failed';
  if (currentAgent === agentName) return 'running';
  return 'pending';
}

export default function AgentPipeline({ status }) {
  const agentResults = status?.agent_results || [];
  const currentAgent = status?.current_agent;
  const overallStatus = status?.status;

  return (
    <div style={{ padding: '24px 0' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {AGENTS.map((agent, idx) => {
          const agentStatus = getAgentStatus(agent.name, agentResults, currentAgent, overallStatus);
          const result = agentResults.find(r => r.agent_name === agent.name);

          return (
            <div key={agent.name} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {/* Connector line */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  background: agentStatus === 'completed' ? 'rgba(16,185,129,0.2)'
                    : agentStatus === 'running' ? 'rgba(59,130,246,0.2)'
                    : agentStatus === 'failed' ? 'rgba(239,68,68,0.2)'
                    : 'rgba(30,41,59,0.8)',
                  border: `2px solid ${
                    agentStatus === 'completed' ? 'rgba(16,185,129,0.5)'
                    : agentStatus === 'running' ? 'rgba(59,130,246,0.8)'
                    : agentStatus === 'failed' ? 'rgba(239,68,68,0.5)'
                    : 'rgba(30,41,59,1)'
                  }`,
                  boxShadow: agentStatus === 'running' ? '0 0 20px rgba(59,130,246,0.4)' : 'none',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                }}>
                  {agentStatus === 'running' ? (
                    <span style={{
                      display: 'inline-block',
                      width: '20px',
                      height: '20px',
                      border: '2px solid rgba(59,130,246,0.3)',
                      borderTop: '2px solid #3b82f6',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite',
                    }} />
                  ) : agentStatus === 'completed' ? '✅' : agentStatus === 'failed' ? '❌' : agent.icon}
                </div>
                {idx < AGENTS.length - 1 && (
                  <div style={{
                    width: '2px',
                    height: '20px',
                    background: agentStatus === 'completed'
                      ? 'rgba(16,185,129,0.4)'
                      : 'rgba(30,41,59,1)',
                    transition: 'all 0.3s ease',
                    marginTop: '4px',
                  }} />
                )}
              </div>

              {/* Agent info */}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                  <span style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: agentStatus === 'completed' ? '#34d399'
                      : agentStatus === 'running' ? '#60a5fa'
                      : agentStatus === 'failed' ? '#fca5a5'
                      : 'var(--text-muted)',
                  }}>
                    {agent.name}
                  </span>
                  {result?.duration_seconds && (
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {result.duration_seconds}s
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {agentStatus === 'running' ? (
                    <span style={{ color: '#60a5fa' }}>● {agent.desc}...</span>
                  ) : agentStatus === 'completed' ? (
                    <span style={{ color: '#34d399' }}>✓ Completed</span>
                  ) : agentStatus === 'failed' ? (
                    <span style={{ color: '#fca5a5' }}>✗ Failed</span>
                  ) : (
                    agent.desc
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
