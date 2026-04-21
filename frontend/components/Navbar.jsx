// ============================================================
// components/Navbar.jsx  –  Top header bar with live indices
// ============================================================
import { useState, useEffect } from 'react';

const INDICES_MOCK = [
  { name: 'NIFTY 50', base: 24856.30, chg: 0.58 },
  { name: 'SENSEX',   base: 81624.10, chg: 0.58 },
  { name: 'NIFTY IT', base: 38745.60, chg: -0.32 },
];

export default function Navbar({ tab }) {
  const TAB_TITLES = {
    dashboard : 'Dashboard',
    advisor   : 'AI Financial Advisor',
    sip       : 'SIP Growth Planner',
    loans     : 'Loan Eligibility Checker',
    stocks    : 'Stock Market',
    portfolio : 'Portfolio Optimizer',
    documents : 'Document Analyzer',
    risk      : 'Risk Profile Assessment',
  };

  const [indices, setIndices] = useState(INDICES_MOCK.map(i => ({ ...i, value: i.base })));

  // Simulate live price ticks every 4 s
  useEffect(() => {
    const t = setInterval(() => {
      setIndices(prev => prev.map(idx => ({
        ...idx,
        value: +(idx.value * (1 + (Math.random() - 0.5) * 0.0008)).toFixed(2),
      })));
    }, 4000);
    return () => clearInterval(t);
  }, []);

  const dateStr = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <header style={{ background: '#07111f', borderBottom: '1px solid #1e2d45', padding: '14px 26px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
      <div>
        <h1 style={{ fontSize: 18, fontWeight: 700, color: '#e2e8f0', margin: 0 }}>
          {TAB_TITLES[tab] || 'MoneyBrain AI'}
        </h1>
        <p style={{ fontSize: 11, color: '#4a6080', marginTop: 2 }}>{dateStr}</p>
      </div>

      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        {indices.map(idx => (
          <div key={idx.name} style={{ padding: '6px 14px', background: '#0d1b2e', border: '1px solid #1e2d45', borderRadius: 8, display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 10, color: '#4a6080', fontWeight: 600 }}>{idx.name}</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#e2e8f0' }}>{idx.value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: idx.chg >= 0 ? '#00d4b4' : '#ef4444' }}>
              {idx.chg >= 0 ? '▲' : '▼'} {Math.abs(idx.chg).toFixed(2)}%
            </span>
          </div>
        ))}
      </div>
    </header>
  );
}
