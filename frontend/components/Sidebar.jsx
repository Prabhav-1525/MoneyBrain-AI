// ============================================================
// components/Sidebar.jsx  –  Left navigation sidebar
// ============================================================
const NAV_ITEMS = [
  { id: 'dashboard', icon: '⬡', label: 'Dashboard'         },
  { id: 'advisor',   icon: '◈', label: 'AI Advisor'         },
  { id: 'sip',       icon: '◎', label: 'SIP Planner'        },
  { id: 'loans',     icon: '⬦', label: 'Loan Checker'       },
  { id: 'stocks',    icon: '▲', label: 'Stock Market'       },
  { id: 'portfolio', icon: '◇', label: 'Portfolio AI'       },
  { id: 'documents', icon: '▣', label: 'Documents'          },
  { id: 'risk',      icon: '◉', label: 'Risk Profile'       },
];

export default function Sidebar({ tab, setTab, user, onLogout }) {
  return (
    <aside style={{ width: 210, background: '#07111f', borderRight: '1px solid #1e2d45', display: 'flex', flexDirection: 'column', flexShrink: 0, height: '100vh' }}>
      {/* Logo */}
      <div style={{ padding: '22px 18px 20px', borderBottom: '1px solid #1e2d45', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 26, color: '#00d4b4' }}>◈</span>
        <div>
          <div style={{ fontSize: 17, fontWeight: 800, color: '#e2e8f0', letterSpacing: '-0.5px' }}>MoneyBrain AI</div>
          <div style={{ fontSize: 9, color: '#00d4b4', textTransform: 'uppercase', letterSpacing: '1.2px' }}>Financial AI</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '14px 10px', overflowY: 'auto' }}>
        {NAV_ITEMS.map(n => (
          <button
            key={n.id}
            onClick={() => setTab(n.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              width: '100%', padding: '10px 10px', borderRadius: 9,
              border: 'none', marginBottom: 3,
              background  : tab === n.id ? '#00d4b412' : 'transparent',
              color       : tab === n.id ? '#00d4b4' : '#4a6080',
              fontSize    : 13, fontWeight: tab === n.id ? 700 : 500,
              fontFamily  : 'inherit', textAlign: 'left',
              transition  : 'all .15s',
            }}
          >
            <span style={{ fontSize: 14, width: 18, textAlign: 'center' }}>{n.icon}</span>
            {n.label}
            {tab === n.id && <span style={{ marginLeft: 'auto', width: 5, height: 5, borderRadius: '50%', background: '#00d4b4' }} />}
          </button>
        ))}
      </nav>

      {/* User footer */}
      <div style={{ padding: '14px 14px 18px', borderTop: '1px solid #1e2d45' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg,#00d4b4,#0891b2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
            {user?.name?.[0] || 'U'}
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 120 }}>{user?.name || 'User'}</div>
            <div style={{ fontSize: 10, color: '#4a6080' }}>{user?.email?.split('@')[0] || ''}</div>
          </div>
        </div>
        <button onClick={onLogout} style={{ width: '100%', padding: 7, background: '#1e2d45', border: 'none', borderRadius: 8, color: '#64748b', fontSize: 12, fontFamily: 'inherit' }}>
          Sign Out
        </button>
      </div>
    </aside>
  );
}
