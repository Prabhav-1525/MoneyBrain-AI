// ============================================================
// components/LoanEligibilityChecker.jsx
// ============================================================
import { useState } from 'react';
import { checkLoanEligibility } from '../services/apiService';

const fmt  = n => new Intl.NumberFormat('en-IN',{maximumFractionDigits:0}).format(n||0);
const fmtC = n => { if(!n)return'₹0'; if(n>=1e7)return`₹${(n/1e7).toFixed(2)} Cr`; if(n>=1e5)return`₹${(n/1e5).toFixed(2)} L`; return`₹${fmt(n)}`; };

const Label = ({c}) => <div style={{fontSize:11,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:5,fontWeight:600}}>{c}</div>;
const Input = ({style={},...p}) => <input {...p} style={{width:'100%',padding:'9px 12px',background:'#091524',border:'1px solid #1e2d45',borderRadius:8,color:'#e2e8f0',fontSize:13,outline:'none',boxSizing:'border-box',fontFamily:'inherit',...style}}/>;
const Sel   = ({children,style={},...p}) => <select {...p} style={{width:'100%',padding:'9px 12px',background:'#091524',border:'1px solid #1e2d45',borderRadius:8,color:'#e2e8f0',fontSize:13,outline:'none',fontFamily:'inherit',...style}}>{children}</select>;

const BANK_RATES = [
  ['SBI',        '8.50','9.65'],
  ['HDFC Bank',  '8.75','9.80'],
  ['ICICI Bank', '8.75','9.90'],
  ['LIC Housing','8.50','9.75'],
  ['Kotak Bank', '8.75','9.85'],
  ['Axis Bank',  '8.75','9.90'],
];

export default function LoanEligibilityChecker() {
  const [form,    setForm   ] = useState({income:85000,creditScore:750,loanAmount:2000000,tenure:20,loanType:'home',annualRate:8.5});
  const [result,  setResult ] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError  ] = useState('');

  const f = k => e => setForm(p=>({...p,[k]:+e.target.value||e.target.value}));

  const check = async () => {
    setLoading(true); setError('');
    try {
      const res = await checkLoanEligibility(form);
      setResult(res);
    } catch(e) {
      setError(e.message);
    }
    setLoading(false);
  };

  const statusColor = result ? (result.eligible ? '#00d4b4' : result.marginal ? '#f59e0b' : '#ef4444') : '#64748b';
  const statusBg    = result ? (result.eligible ? 'linear-gradient(135deg,#041f14,#072d1c)' : result.marginal ? 'linear-gradient(135deg,#1f150a,#2d1c07)' : 'linear-gradient(135deg,#1f0a0a,#2d0707)') : '#0d1b2e';

  return (
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>

      {/* Left – Inputs */}
      <div style={{background:'#0d1b2e',borderRadius:14,padding:'20px',border:'1px solid #1e2d45'}}>
        <div style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:18}}>Loan Details</div>

        <div style={{display:'flex',flexDirection:'column',gap:14}}>
          <div><Label c="Loan Type"/>
            <Sel value={form.loanType} onChange={e=>setForm(p=>({...p,loanType:e.target.value}))}>
              <option value="home">Home Loan</option>
              <option value="personal">Personal Loan</option>
              <option value="car">Car Loan</option>
              <option value="education">Education Loan</option>
            </Sel>
          </div>
          {[
            {k:'income',      l:'Monthly Income (₹)'},
            {k:'creditScore', l:'CIBIL / Credit Score (300–900)'},
            {k:'loanAmount',  l:'Loan Amount Required (₹)'},
            {k:'tenure',      l:'Loan Tenure (Years)'},
            {k:'annualRate',  l:'Interest Rate (% p.a.)'},
          ].map(fi=>(
            <div key={fi.k}><Label c={fi.l}/><Input type="number" value={form[fi.k]} onChange={f(fi.k)}/></div>
          ))}
        </div>

        <button onClick={check} disabled={loading} style={{width:'100%',padding:'11px',marginTop:18,background:'linear-gradient(135deg,#00d4b4,#0891b2)',color:'#fff',border:'none',borderRadius:9,fontSize:13,fontWeight:700,fontFamily:'inherit'}}>
          {loading ? 'Checking…' : 'Check Eligibility →'}
        </button>
        {error && <div style={{marginTop:10,padding:'9px 12px',background:'#ef444418',border:'1px solid #ef444433',borderRadius:8,fontSize:12,color:'#ef4444'}}>{error}</div>}

        {/* Current bank rates */}
        <div style={{marginTop:20}}>
          <div style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:10}}>Current Home Loan Rates</div>
          {BANK_RATES.map(([b,lo,hi])=>(
            <div key={b} style={{display:'flex',justifyContent:'space-between',padding:'7px 0',borderBottom:'1px solid #1e2d45'}}>
              <span style={{fontSize:12,color:'#94a3b8'}}>{b}</span>
              <span style={{fontSize:12,fontWeight:600,color:'#00d4b4'}}>{lo}% – {hi}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right – Result */}
      <div style={{display:'flex',flexDirection:'column',gap:14}}>

        {/* Status card */}
        <div style={{background:statusBg,borderRadius:14,padding:'18px 20px',border:`1px solid ${statusColor}33`}}>
          <Label c="Eligibility Status"/>
          {result ? (
            <>
              <div style={{fontSize:30,fontWeight:800,color:statusColor,marginBottom:6}}>
                {result.eligible ? '✓ ELIGIBLE' : result.marginal ? '⚠ MARGINAL' : '✗ NOT ELIGIBLE'}
              </div>
              <div style={{fontSize:12,color:'#64748b',lineHeight:1.6}}>
                {result.eligible
                  ? 'You meet standard Indian banking criteria for this loan.'
                  : result.marginal
                  ? 'Borderline – consider a co-applicant or larger down payment.'
                  : `DTI ${result.dtiRatio}% exceeds 40% FOIR limit or CIBIL score below 650.`}
              </div>
            </>
          ) : (
            <div style={{fontSize:14,color:'#4a6080'}}>Fill in the form and click "Check Eligibility".</div>
          )}
        </div>

        {/* Metrics */}
        {result && (
          <div style={{background:'#0d1b2e',borderRadius:14,padding:'18px 20px',border:'1px solid #1e2d45'}}>
            <div style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:14}}>Loan Analysis</div>
            {[
              {l:'Monthly EMI',          v:`₹${fmt(result.emi)}`,           c:'#f59e0b'},
              {l:'Total Interest',       v:fmtC(result.totalInterest),       c:'#ef4444'},
              {l:'Total Repayment',      v:fmtC(result.totalPayment),        c:'#e2e8f0'},
              {l:'Debt-to-Income Ratio', v:`${result.dtiRatio}%`,            c:+result.dtiRatio<30?'#00d4b4':+result.dtiRatio<40?'#f59e0b':'#ef4444'},
              {l:'CIBIL Rating',         v:result.cibilInfo?.rating||'—',    c:result.cibilInfo?.rating==='Excellent'||result.cibilInfo?.rating==='Very Good'?'#00d4b4':'#f59e0b'},
              {l:'Max Eligible Loan',    v:fmtC(result.maxEligibleLoan),     c:'#94a3b8'},
              {l:'Affordability Score',  v:`${result.affordabilityScore}/100`,c:'#8b5cf6'},
              {l:'Adjusted Rate',        v:`${result.adjustedRate}% p.a.`,   c:'#3b82f6'},
            ].map(m=>(
              <div key={m.l} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #1e2d45'}}>
                <span style={{fontSize:12,color:'#4a6080'}}>{m.l}</span>
                <span style={{fontSize:12,fontWeight:700,color:m.c}}>{m.v}</span>
              </div>
            ))}
          </div>
        )}

        {/* Tips */}
        {result?.tips?.length > 0 && (
          <div style={{background:'#0d1b2e',borderRadius:14,padding:'16px 18px',border:'1px solid #1e2d45'}}>
            <div style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:10}}>Recommendations</div>
            {result.tips.map((tip,i)=>(
              <div key={i} style={{display:'flex',gap:8,marginBottom:9,alignItems:'flex-start'}}>
                <span style={{color:'#00d4b4',flexShrink:0,marginTop:1}}>›</span>
                <span style={{fontSize:12,color:'#94a3b8',lineHeight:1.6}}>{tip}</span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
