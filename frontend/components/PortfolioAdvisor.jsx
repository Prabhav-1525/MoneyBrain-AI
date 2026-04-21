// ============================================================
// components/PortfolioAdvisor.jsx  –  AI portfolio optimization
// ============================================================
import { useState } from 'react';
import { optimizePortfolio } from '../services/apiService';

const fmtC = n => { if(!n)return'₹0'; if(n>=1e7)return`₹${(n/1e7).toFixed(2)} Cr`; if(n>=1e5)return`₹${(n/1e5).toFixed(2)} L`; return`₹${n.toLocaleString('en-IN')}`; };
const Label = ({c}) => <div style={{fontSize:11,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:5,fontWeight:600}}>{c}</div>;
const Input = ({style={},...p}) => <input {...p} style={{width:'100%',padding:'9px 12px',background:'#091524',border:'1px solid #1e2d45',borderRadius:8,color:'#e2e8f0',fontSize:13,outline:'none',boxSizing:'border-box',fontFamily:'inherit',...style}}/>;
const Sel   = ({children,...p}) => <select {...p} style={{width:'100%',padding:'9px 12px',background:'#091524',border:'1px solid #1e2d45',borderRadius:8,color:'#e2e8f0',fontSize:13,outline:'none',fontFamily:'inherit'}}>{children}</select>;

function Donut({ slices }) {
  const r=42,cx=54,cy=54,circ=2*Math.PI*r;
  let offset=0;
  const total=slices.reduce((s,x)=>s+(x.percentage||0),0)||1;
  return (
    <svg width={108} height={108} viewBox="0 0 108 108">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1e2d45" strokeWidth={15}/>
      {slices.map((s,i)=>{
        const dash=(s.percentage/total)*circ;
        const el=<circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.color||'#00d4b4'} strokeWidth={15} strokeDasharray={`${dash} ${circ-dash}`} strokeDashoffset={-offset} style={{transition:'all .8s ease'}}/>;
        offset+=dash; return el;
      })}
    </svg>
  );
}

export default function PortfolioAdvisor({ profile }) {
  const [form,    setForm   ] = useState({ income:profile?.income||85000, savings:profile?.savings||40000, age:profile?.age||32, riskTolerance:profile?.riskTolerance||'moderate', goal:profile?.goal||'wealth', timeHorizon:10, existingInvestments:profile?.existingInv||0 });
  const [result,  setResult ] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError  ] = useState('');

  const f = k => e => setForm(p=>({...p,[k]:e.target.type==='number'?+e.target.value:e.target.value}));

  const optimize = async () => {
    setLoading(true); setError('');
    try {
      const res = await optimizePortfolio(form);

      // Convert allocation object → array if needed
      if (res.allocation && !Array.isArray(res.allocation)) {
        const colors = ['#00d4b4','#f59e0b','#8b5cf6','#3b82f6','#ef4444','#10b981'];
        res.allocation = Object.entries(res.allocation).map(([key, val], i) => ({
          category: key.replace(/_/g,' ').replace(/\b\w/g, c => c.toUpperCase()),
          percentage: typeof val === 'number' ? val : parseFloat(val) || 0,
          color: colors[i % colors.length],
        }));
      }

      // Normalize other fields to match what the UI expects
      res.summary              = res.advice           || res.summary              || 'AI-generated portfolio based on your profile.';
      res.expectedAnnualReturn = res.expected_return  || res.expectedAnnualReturn || 'N/A';
      res.topPicks             = res.recommendations  || res.topPicks             || [];
      // Calculate projections from user inputs if Groq doesn't return them
      if (!res.projections || !res.projections.fv10) {
        const monthly = form.savings;
        const rate    = parseFloat(res.expectedAnnualReturn) / 100 || 0.13;
        const r       = rate / 12;
        const fv = (years) => {
          const n = years * 12;
          return Math.round(monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r));
        };
        res.projections = {
          fv10      : fv(10),
          fv20      : fv(20),
          monthlySIP: monthly,
        };
      }

      setResult(res);
    } catch(e) { setError(e.message); }
    setLoading(false);
  };

  return (
    <div style={{display:'grid',gridTemplateColumns:'320px 1fr',gap:16}}>

      {/* Left – Inputs */}
      <div style={{background:'#0d1b2e',borderRadius:14,padding:'20px',border:'1px solid #1e2d45',display:'flex',flexDirection:'column',gap:13}}>
        <div style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:4}}>Portfolio Parameters</div>

        {[
          {k:'income',             l:'Monthly Income (₹)',    t:'number'},
          {k:'savings',            l:'Monthly Savings (₹)',   t:'number'},
          {k:'age',                l:'Age',                   t:'number'},
          {k:'existingInvestments',l:'Existing Corpus (₹)',   t:'number'},
        ].map(fi=>(
          <div key={fi.k}><Label c={fi.l}/><Input type={fi.t} value={form[fi.k]} onChange={f(fi.k)}/></div>
        ))}

        <div><Label c="Risk Tolerance"/>
          <Sel value={form.riskTolerance} onChange={f('riskTolerance')}>
            <option value="conservative">Conservative</option>
            <option value="moderate">Moderate</option>
            <option value="aggressive">Aggressive</option>
          </Sel>
        </div>

        <div><Label c="Investment Goal"/>
          <Sel value={form.goal} onChange={f('goal')}>
            <option value="wealth">Wealth Creation</option>
            <option value="retirement">Retirement</option>
            <option value="home">Home Purchase</option>
            <option value="education">Child Education</option>
          </Sel>
        </div>

        <div>
          <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}><Label c="Time Horizon"/><span style={{fontSize:13,fontWeight:700,color:'#00d4b4'}}>{form.timeHorizon} yrs</span></div>
          <input type="range" min={1} max={30} value={form.timeHorizon} onChange={f('timeHorizon')} style={{width:'100%',accentColor:'#00d4b4'}}/>
        </div>

        <button onClick={optimize} disabled={loading} style={{width:'100%',padding:'11px',background:'linear-gradient(135deg,#00d4b4,#0891b2)',color:'#fff',border:'none',borderRadius:9,fontSize:13,fontWeight:700,fontFamily:'inherit',marginTop:4}}>
          {loading ? 'Generating AI Portfolio…' : '◈ Generate AI Portfolio'}
        </button>
        {error && <div style={{padding:'9px 12px',background:'#ef444418',border:'1px solid #ef444433',borderRadius:8,fontSize:12,color:'#ef4444'}}>{error}</div>}
      </div>

      {/* Right – Results */}
      <div style={{display:'flex',flexDirection:'column',gap:14}}>
        {!result ? (
          <div style={{background:'#0d1b2e',borderRadius:14,border:'1px solid #1e2d45',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',flex:1,minHeight:360}}>
            <div style={{fontSize:48,color:'#1e2d45',marginBottom:16}}>◇</div>
            <div style={{fontSize:14,color:'#4a6080',textAlign:'center',lineHeight:1.7}}>Configure your parameters<br/>and click <strong style={{color:'#00d4b4'}}>Generate AI Portfolio</strong><br/>for a personalised recommendation.</div>
          </div>
        ) : (
          <>
            {/* Summary banner */}
            <div style={{background:'linear-gradient(135deg,#08172a,#0d2238)',borderRadius:14,padding:'18px 20px',border:'1px solid #00d4b422'}}>
              <div style={{display:'flex',gap:8,alignItems:'center',marginBottom:10}}>
                <span style={{color:'#00d4b4'}}>◈</span>
                <span style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px'}}>AI Portfolio Summary</span>
              </div>
              <p style={{fontSize:13,color:'#94a3b8',lineHeight:1.75,margin:'0 0 14px'}}>{result.summary}</p>
              <div style={{display:'flex',flexWrap:'wrap',gap:10}}>
                {[
                  {l:'Expected Return',v:result.expectedAnnualReturn,                                                               c:'#00d4b4'},
                  {l:'10-Year Value',  v:fmtC(result.projections?.fv10),                                                           c:'#f59e0b'},
                  {l:'20-Year Value',  v:fmtC(result.projections?.fv20),                                                           c:'#8b5cf6'},
                  {l:'Monthly SIP',   v:`₹${(result.projections?.monthlySIP||0).toLocaleString('en-IN')}`,                        c:'#3b82f6'},
                ].map(m=>(
                  <div key={m.l} style={{background:'#091524',borderRadius:10,padding:'10px 14px',border:'1px solid #1e2d45',minWidth:130}}>
                    <Label c={m.l}/>
                    <div style={{fontSize:17,fontWeight:700,color:m.c}}>{m.v}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
              {/* Donut + allocation */}
              <div style={{background:'#0d1b2e',borderRadius:14,padding:'18px 20px',border:'1px solid #1e2d45'}}>
                <div style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:14}}>Asset Allocation</div>
                <div style={{display:'flex',alignItems:'center',gap:18}}>
                  {Array.isArray(result.allocation) && result.allocation.length > 0 && <Donut slices={result.allocation}/>}
                  <div style={{flex:1}}>
                    {Array.isArray(result.allocation) && result.allocation.map((a,i)=>(
                      <div key={i} style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:9}}>
                        <div style={{display:'flex',alignItems:'center',gap:7}}>
                          <div style={{width:7,height:7,borderRadius:'50%',background:a.color||'#00d4b4'}}/>
                          <span style={{fontSize:11,color:'#94a3b8'}}>{a.category}</span>
                        </div>
                        <div style={{textAlign:'right'}}>
                          <span style={{fontSize:12,fontWeight:700,color:'#e2e8f0'}}>{a.percentage}%</span>
                          {a.expectedReturn && <span style={{fontSize:9,color:'#4a6080',marginLeft:5}}>~{a.expectedReturn}%</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top picks + tax tip */}
              <div style={{background:'#0d1b2e',borderRadius:14,padding:'18px 20px',border:'1px solid #1e2d45'}}>
                <div style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:12}}>AI Top Picks</div>
                {Array.isArray(result.topPicks) && result.topPicks.map((pick,i)=>(
                  <div key={i} style={{display:'flex',alignItems:'center',gap:10,padding:'9px 11px',background:'#091524',border:'1px solid #1e2d45',borderRadius:9,marginBottom:8}}>
                    <div style={{width:20,height:20,borderRadius:'50%',background:'linear-gradient(135deg,#00d4b4,#0891b2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:9,fontWeight:700,color:'#fff',flexShrink:0}}>{i+1}</div>
                    <span style={{fontSize:12,color:'#e2e8f0'}}>{pick}</span>
                  </div>
                ))}
                {result.taxTip && (
                  <div style={{marginTop:12,padding:'10px 12px',background:'#f59e0b12',border:'1px solid #f59e0b33',borderRadius:9}}>
                    <div style={{fontSize:10,color:'#f59e0b',fontWeight:700,marginBottom:3}}>💡 Tax Tip</div>
                    <div style={{fontSize:11,color:'#94a3b8',lineHeight:1.55}}>{result.taxTip}</div>
                  </div>
                )}
                {result.rebalanceFrequency && (
                  <div style={{marginTop:8,fontSize:11,color:'#4a6080'}}>⟳ Rebalance: {result.rebalanceFrequency}</div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

    </div>
  );
}