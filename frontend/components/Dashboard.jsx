// ============================================================
// components/Dashboard.jsx  –  Main financial overview
// ============================================================
import { useState, useEffect } from 'react';
import { analyzeProfile } from '../services/apiService';
import FinancialProfileForm from './FinancialProfileForm';

const fmt  = n  => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n || 0);
const fmtC = n  => { if (!n) return '₹0'; if (n >= 1e7) return `₹${(n/1e7).toFixed(2)} Cr`; if (n >= 1e5) return `₹${(n/1e5).toFixed(2)} L`; return `₹${fmt(n)}`; };
const clamp = (v,lo,hi) => Math.max(lo, Math.min(hi, v));

function sipFV(m, r, y) { const mr=r/100/12,n=y*12; return mr===0?m*n:m*((Math.pow(1+mr,n)-1)/mr)*(1+mr); }

function MiniBar({ data, color='#00d4b4' }) {
  const max = Math.max(...data.map(d=>d.v));
  return (
    <div style={{ display:'flex', alignItems:'flex-end', gap:4, height:60 }}>
      {data.map((d,i) => (
        <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:3 }}>
          <div style={{ width:'100%', height:`${(d.v/max)*50}px`, background:`linear-gradient(180deg,${color},${color}55)`, borderRadius:'3px 3px 0 0', transition:'height .6s ease' }} />
          <span style={{ fontSize:9, color:'#4a6080', whiteSpace:'nowrap' }}>{d.l}</span>
        </div>
      ))}
    </div>
  );
}

function Donut({ slices }) {
  const r=40, cx=55, cy=55, circ=2*Math.PI*r;
  let offset=0;
  const total=slices.reduce((s,x)=>s+x.pct,0);
  return (
    <svg width={110} height={110} viewBox="0 0 110 110">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1e2d45" strokeWidth={15}/>
      {slices.map((s,i)=>{ const dash=(s.pct/total)*circ; const el=<circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth={15} strokeDasharray={`${dash} ${circ-dash}`} strokeDashoffset={-offset} style={{transition:'stroke-dasharray 1s ease'}}/>;  offset+=dash; return el; })}
    </svg>
  );
}

export default function Dashboard({ profile, setProfile, setTab }) {
  const [aiInsight, setAiInsight] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [showForm,  setShowForm ] = useState(false);

  const healthScore = clamp(Math.round(
    (profile.savings/profile.income)*35 +
    (profile.existingInv/(profile.income*12))*25 +
    (profile.age < 40 ? 20 : 12) +
    (profile.riskTolerance==='aggressive'?15:profile.riskTolerance==='moderate'?10:5)
  ),0,100);

  const sipProjected = Math.round(sipFV(Math.round(profile.savings*0.7), 12, 10));
  const sipInvested  = Math.round(profile.savings*0.7)*120;

  const alloc = [
    {pct:40,color:'#00d4b4',label:'Equity'},
    {pct:25,color:'#3b82f6',label:'Debt'},
    {pct:20,color:'#f59e0b',label:'Gold'},
    {pct:15,color:'#8b5cf6',label:'Cash'},
  ];

  const sipBarData = [2,4,6,8,10].map(y=>({l:`Y${y}`,v:sipFV(Math.round(profile.savings*0.7),12,y)}));

  const refreshInsight = async () => {
    setAiLoading(true);
    try {
      const res = await analyzeProfile(profile);
      // Show first 300 chars as dashboard snippet
      setAiInsight(res.advice?.slice(0,300) + '…');
    } catch (e) {
      setAiInsight('Unable to load AI insight. Check your backend connection.');
    }
    setAiLoading(false);
  };

  useEffect(() => { refreshInsight(); }, []); // eslint-disable-line

  const Card = ({children,style={}}) => <div style={{background:'#0d1b2e',borderRadius:14,padding:'18px 20px',border:'1px solid #1e2d45',...style}}>{children}</div>;
  const Label = ({c}) => <div style={{fontSize:11,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:6,fontWeight:600}}>{c}</div>;

  return (
    <div style={{display:'flex',flexDirection:'column',gap:18}}>

      {/* ── Stat Cards ── */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:14}}>
        {[
          {label:'Monthly Income',    value:`₹${fmt(profile.income)}`,     sub:`Gross monthly`,            color:'#00d4b4'},
          {label:'Net Savings',       value:`₹${fmt(profile.savings)}`,    sub:`${Math.round((profile.savings/profile.income)*100)}% savings rate`, color:'#3b82f6'},
          {label:'Financial Health',  value:`${healthScore}/100`,           sub:healthScore>70?'Excellent ✓':healthScore>50?'Good':'Needs Work',     color:healthScore>70?'#00d4b4':healthScore>50?'#f59e0b':'#ef4444'},
          {label:'Invested Corpus',   value:fmtC(profile.existingInv),     sub:'Current portfolio',        color:'#8b5cf6'},
        ].map((s,i)=>(
          <Card key={i}>
            <Label c={s.label}/>
            <div style={{fontSize:22,fontWeight:800,color:s.color,letterSpacing:'-0.5px',marginBottom:4}}>{s.value}</div>
            <div style={{fontSize:11,color:'#4a6080'}}>{s.sub}</div>
          </Card>
        ))}
      </div>

      {/* ── Charts Row ── */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:16}}>
        <Card>
          <div style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:14}}>Portfolio Allocation</div>
          <div style={{display:'flex',alignItems:'center',gap:16}}>
            <Donut slices={alloc}/>
            <div style={{flex:1}}>
              {alloc.map((s,i)=>(
                <div key={i} style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
                  <div style={{display:'flex',alignItems:'center',gap:6}}>
                    <div style={{width:7,height:7,borderRadius:'50%',background:s.color}}/>
                    <span style={{fontSize:11,color:'#94a3b8'}}>{s.label}</span>
                  </div>
                  <span style={{fontSize:11,fontWeight:700,color:'#e2e8f0'}}>{s.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <div style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:14}}>SIP 10-Year Projection</div>
          <MiniBar data={sipBarData} color="#00d4b4"/>
          <div style={{display:'flex',justifyContent:'space-between',marginTop:12}}>
            <div><Label c="Invested"/><div style={{fontSize:14,fontWeight:700,color:'#94a3b8'}}>{fmtC(sipInvested)}</div></div>
            <div style={{textAlign:'right'}}><Label c="Est. Value"/><div style={{fontSize:14,fontWeight:700,color:'#00d4b4'}}>{fmtC(sipProjected)}</div></div>
          </div>
        </Card>

        <Card style={{background:'linear-gradient(135deg,#08172a,#0d2238)',border:'1px solid #00d4b422'}}>
          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:12}}>
            <span style={{color:'#00d4b4'}}>◈</span>
            <span style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px'}}>AI Insight</span>
            <span style={{marginLeft:'auto',fontSize:9,color:'#00d4b4',background:'#00d4b412',padding:'2px 8px',borderRadius:8,fontWeight:700}}>LIVE</span>
          </div>
          {aiLoading
            ? <p style={{fontSize:12,color:'#4a6080',lineHeight:1.7}}>Analysing your profile…</p>
            : <p style={{fontSize:12,color:'#94a3b8',lineHeight:1.75,margin:0}}>{aiInsight || 'Click below to get your AI financial insight.'}</p>
          }
          <button onClick={()=>setTab('advisor')} style={{display:'block',width:'100%',padding:'10px',marginTop:14,background:'linear-gradient(135deg,#00d4b4,#0891b2)',color:'#fff',border:'none',borderRadius:9,fontSize:12,fontWeight:700,fontFamily:'inherit'}}>
            Chat with AI Advisor →
          </button>
        </Card>
      </div>

      {/* ── Profile Form Toggle ── */}
      <Card>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom: showForm ? 16 : 0}}>
          <span style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px'}}>Financial Profile</span>
          <button onClick={()=>setShowForm(p=>!p)} style={{padding:'6px 14px',background:'#1e2d45',border:'none',borderRadius:8,color:'#94a3b8',fontSize:12,fontFamily:'inherit'}}>
            {showForm ? 'Hide ▲' : 'Edit Profile ▼'}
          </button>
        </div>
        {showForm && <FinancialProfileForm profile={profile} setProfile={setProfile} onSave={()=>{setShowForm(false);refreshInsight();}}/>}
      </Card>

    </div>
  );
}
