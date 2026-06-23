import React from 'react';
import {
  RadialBarChart, RadialBar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';

function ScoreGauge({ value, max, label, color }) {
  const pct = Math.round((value / max) * 100);
  const data = [{ value: pct, fill: color }, { value: 100 - pct, fill: 'transparent' }];

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: '12px',
      padding: '20px',
      textAlign: 'center',
      flex: 1,
      minWidth: '140px',
    }}>
      <div style={{ height: '100px', position: 'relative' }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%" cy="70%"
            innerRadius="60%" outerRadius="90%"
            startAngle={180} endAngle={0}
            data={[{ value: pct, fill: color }]}
          >
            <RadialBar dataKey="value" cornerRadius={4} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div style={{
          position: 'absolute',
          bottom: '8px',
          left: '50%',
          transform: 'translateX(-50%)',
          fontSize: '22px',
          fontWeight: '800',
          color: color,
        }}>
          {value?.toFixed(1) ?? '--'}
        </div>
      </div>
      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', fontWeight: '500' }}>
        {label}
      </div>
    </div>
  );
}

function AgentTimingChart({ agentResults }) {
  if (!agentResults?.length) return null;
  const data = agentResults
    .filter(r => r.duration_seconds)
    .map(r => ({
      name: r.agent_name.split(' ')[0],
      seconds: r.duration_seconds,
      status: r.status,
    }));

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: '12px',
      padding: '20px',
    }}>
      <h3 style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px', fontWeight: '600' }}>
        AGENT PROCESSING TIME (seconds)
      </h3>
      <ResponsiveContainer width="100%" height={140}>
        <BarChart data={data} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px' }}
            labelStyle={{ color: 'var(--text-primary)' }}
            itemStyle={{ color: 'var(--accent-blue-light)' }}
          />
          <Bar dataKey="seconds" fill="url(#blueGradient)" radius={[4, 4, 0, 0]} />
          <defs>
            <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function MetricsDashboard({ result }) {
  if (!result) return null;

  const {
    sentiment_score,
    confidence_score,
    key_insights = [],
    top_opportunities = [],
    top_risks = [],
    agent_results = [],
    total_duration_seconds,
  } = result;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* Score Gauges */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <ScoreGauge
          value={sentiment_score}
          max={10}
          label="Sentiment Score /10"
          color="#10b981"
        />
        <ScoreGauge
          value={confidence_score}
          max={100}
          label="Confidence Score /100"
          color="#3b82f6"
        />
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '20px',
          flex: 1,
          minWidth: '140px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px',
        }}>
          <div style={{ fontSize: '28px', fontWeight: '800', color: '#f59e0b' }}>
            {total_duration_seconds ? `${Math.round(total_duration_seconds)}s` : '--'}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '500' }}>
            TOTAL ANALYSIS TIME
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            {agent_results.length} agents used
          </div>
        </div>
      </div>

      {/* Agent Timing */}
      <AgentTimingChart agentResults={agent_results} />

      {/* Key Insights */}
      {key_insights.length > 0 && (
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '20px',
        }}>
          <h3 style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px', fontWeight: '600' }}>
            KEY INSIGHTS
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {key_insights.map((insight, i) => (
              <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <span style={{
                  minWidth: '22px',
                  height: '22px',
                  borderRadius: '50%',
                  background: 'rgba(59,130,246,0.2)',
                  color: '#60a5fa',
                  fontSize: '11px',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: '1px',
                }}>
                  {i + 1}
                </span>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  {insight}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Opportunities & Risks */}
      {(top_opportunities.length > 0 || top_risks.length > 0) && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {top_opportunities.length > 0 && (
            <div style={{
              background: 'rgba(16,185,129,0.05)',
              border: '1px solid rgba(16,185,129,0.2)',
              borderRadius: '12px',
              padding: '16px',
            }}>
              <h3 style={{ fontSize: '12px', color: '#34d399', marginBottom: '10px', fontWeight: '600' }}>
                ▲ TOP OPPORTUNITIES
              </h3>
              {top_opportunities.map((opp, i) => (
                <div key={i} style={{ fontSize: '12px', color: 'var(--text-secondary)', padding: '4px 0', borderBottom: i < top_opportunities.length - 1 ? '1px solid rgba(16,185,129,0.1)' : 'none' }}>
                  {opp}
                </div>
              ))}
            </div>
          )}
          {top_risks.length > 0 && (
            <div style={{
              background: 'rgba(239,68,68,0.05)',
              border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: '12px',
              padding: '16px',
            }}>
              <h3 style={{ fontSize: '12px', color: '#fca5a5', marginBottom: '10px', fontWeight: '600' }}>
                ▼ TOP RISKS
              </h3>
              {top_risks.map((risk, i) => (
                <div key={i} style={{ fontSize: '12px', color: 'var(--text-secondary)', padding: '4px 0', borderBottom: i < top_risks.length - 1 ? '1px solid rgba(239,68,68,0.1)' : 'none' }}>
                  {risk}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
