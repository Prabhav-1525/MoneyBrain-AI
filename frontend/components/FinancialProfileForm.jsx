// ============================================================
// components/FinancialProfileForm.jsx
// ============================================================
const Label = ({c}) => <div style={{fontSize:11,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:5,fontWeight:600}}>{c}</div>;
const Input = ({style={}, ...p}) => <input {...p} style={{width:'100%',padding:'9px 12px',background:'#091524',border:'1px solid #1e2d45',borderRadius:8,color:'#e2e8f0',fontSize:13,outline:'none',boxSizing:'border-box',fontFamily:'inherit',...style}}/>;
const Sel   = ({children,style={}, ...p}) => <select {...p} style={{width:'100%',padding:'9px 12px',background:'#091524',border:'1px solid #1e2d45',borderRadius:8,color:'#e2e8f0',fontSize:13,outline:'none',fontFamily:'inherit',...style}}>{children}</select>;

export default function FinancialProfileForm({ profile, setProfile, onSave }) {
  const f = k => e => setProfile(p => ({ ...p, [k]: e.target.type==='number'?+e.target.value:e.target.value }));

  return (
    <div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12}}>
        {[
          {k:'name',     l:'Full Name',              t:'text'},
          {k:'income',   l:'Monthly Income (₹)',     t:'number'},
          {k:'expenses', l:'Monthly Expenses (₹)',   t:'number'},
          {k:'savings',  l:'Monthly Savings (₹)',    t:'number'},
          {k:'existingInv', l:'Current Investments (₹)', t:'number'},
          {k:'age',      l:'Age',                    t:'number'},
        ].map(fi=>(
          <div key={fi.k}><Label c={fi.l}/><Input type={fi.t} value={profile[fi.k]||''} onChange={f(fi.k)}/></div>
        ))}
        <div>
          <Label c="Risk Tolerance"/>
          <Sel value={profile.riskTolerance||'moderate'} onChange={f('riskTolerance')}>
            <option value="conservative">Conservative</option>
            <option value="moderate">Moderate</option>
            <option value="aggressive">Aggressive</option>
          </Sel>
        </div>
        <div>
          <Label c="Investment Goal"/>
          <Sel value={profile.goal||'wealth'} onChange={f('goal')}>
            <option value="wealth">Wealth Creation</option>
            <option value="retirement">Retirement</option>
            <option value="home">Home Purchase</option>
            <option value="education">Child Education</option>
            <option value="tax">Tax Saving</option>
          </Sel>
        </div>
      </div>
      <button onClick={onSave} style={{marginTop:16,padding:'10px 28px',background:'linear-gradient(135deg,#00d4b4,#0891b2)',color:'#fff',border:'none',borderRadius:9,fontSize:13,fontWeight:700,fontFamily:'inherit'}}>
        Save & Refresh AI Insights
      </button>
    </div>
  );
}
