// ============================================================
// pages/dashboard.jsx  –  Main application shell
// All feature tabs are rendered here after login
// ============================================================
import { useState, useEffect } from 'react';
import { useRouter }           from 'next/router';
import Head                    from 'next/head';
import dynamic                 from 'next/dynamic';

import Sidebar  from '../components/Sidebar';
import Navbar   from '../components/Navbar';
import { authService } from '../services/authService';

// Lazy-load heavy components to keep initial bundle small
const Dashboard            = dynamic(()=>import('../components/Dashboard'));
const ChatbotAdvisor       = dynamic(()=>import('../components/ChatbotAdvisor'));
const SipCalculator        = dynamic(()=>import('../components/SipCalculator'));
const LoanEligibilityChecker= dynamic(()=>import('../components/LoanEligibilityChecker'));
const StockMarketPage      = dynamic(()=>import('../components/MarketOverview'));
const PortfolioAdvisor     = dynamic(()=>import('../components/PortfolioAdvisor'));
const DocumentUpload       = dynamic(()=>import('./documents'));
const RiskProfile          = dynamic(()=>import('./risk'));

export default function DashboardPage() {
  const router = useRouter();
  const [user,    setUser   ] = useState(null);
  const [tab,     setTab    ] = useState('dashboard');
  const [profile, setProfile] = useState({
    name:'Arjun Sharma', age:32, income:85000, expenses:45000,
    savings:40000, existingInv:250000, riskTolerance:'moderate', goal:'wealth',
  });

  // Auth guard
  useEffect(() => {
    if (!authService.isAuthenticated()) { router.replace('/login'); return; }
    const cached = authService.getCachedUser();
    if (cached) { setUser(cached); if(cached.name) setProfile(p=>({...p,name:cached.name})); }
    authService.fetchCurrentUser().then(u => { if(u){ setUser(u); setProfile(p=>({...p,name:u.name})); } });
  }, []);

  if (!user) return (
    <div style={{minHeight:'100vh',background:'#060e1d',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:"'DM Sans',sans-serif",color:'#4a6080',fontSize:14}}>
      Loading MoneyBrain AI…
    </div>
  );

  const logout = () => { authService.logout(); router.replace('/login'); };

  return (
    <>
      <Head>
        <title>MoneyBrain AI – Dashboard</title>
        <link rel="preconnect" href="https://fonts.googleapis.com"/>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
      </Head>

      <div style={{display:'flex',height:'100vh',background:'#060e1d',fontFamily:"'DM Sans','Segoe UI',sans-serif",color:'#e2e8f0',overflow:'hidden'}}>
        <Sidebar tab={tab} setTab={setTab} user={{...user,name:profile.name}} onLogout={logout}/>

        <div style={{flex:1,display:'flex',flexDirection:'column',overflow:'hidden'}}>
          <Navbar tab={tab}/>

          <main style={{flex:1,overflowY:'auto',padding:'22px 24px'}}>
            {tab==='dashboard' && <Dashboard  profile={profile} setProfile={setProfile} setTab={setTab}/>}
            {tab==='advisor'   && <ChatbotAdvisor profile={profile}/>}
            {tab==='sip'       && <SipCalculator/>}
            {tab==='loans'     && <LoanEligibilityChecker/>}
            {tab==='stocks'    && <StockMarketPage/>}
            {tab==='portfolio' && <PortfolioAdvisor profile={profile}/>}
            {tab==='documents' && <DocumentUploadTab/>}
            {tab==='risk'      && <RiskProfileTab profile={profile}/>}
          </main>
        </div>
      </div>
    </>
  );
}

// ── Inline tab components (thin wrappers) ─────────────────
function DocumentUploadTab() {
  const [text,    setText   ] = useState('');
  const [docType, setDocType] = useState('bank_statement');
  const [result,  setResult ] = useState('');
  const [loading, setLoading] = useState(false);
  const { analyzeDocument } = require('../services/apiService');

  const analyze = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try { const r = await analyzeDocument({documentText:text,documentType:docType}); setResult(r.analysis); }
    catch(e) { setResult('Error: '+e.message); }
    setLoading(false);
  };

  const S = { inp:{width:'100%',padding:'10px 13px',background:'#091524',border:'1px solid #1e2d45',borderRadius:8,color:'#e2e8f0',fontSize:13,outline:'none',boxSizing:'border-box',fontFamily:'inherit'} };
  const Card = ({children,style={}}) => <div style={{background:'#0d1b2e',borderRadius:14,padding:'20px 22px',border:'1px solid #1e2d45',...style}}>{children}</div>;
  const Label = ({c}) => <div style={{fontSize:11,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:6,fontWeight:600}}>{c}</div>;

  return (
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:18}}>
      <Card style={{display:'flex',flexDirection:'column'}}>
        <Label c="Document Analyzer"/>
        <div style={{marginBottom:14}}><Label c="Document Type"/>
          <select value={docType} onChange={e=>setDocType(e.target.value)} style={S.inp}>
            <option value="bank_statement">Bank Statement</option>
            <option value="salary_slip">Salary Slip</option>
            <option value="itr">Income Tax Return</option>
            <option value="investment_statement">Investment Statement</option>
          </select>
        </div>
        <Label c="Paste Document Text"/>
        <textarea value={text} onChange={e=>setText(e.target.value)}
          placeholder={`Paste your ${docType.replace('_',' ')} text here…\n\nExample:\nHDFC Bank Statement\nPeriod: Jan 2025\nOpening Balance: ₹45,230\nTotal Credits: ₹85,000\nTotal Debits: ₹61,450`}
          style={{...S.inp,flex:1,minHeight:260,resize:'none',fontFamily:'monospace',fontSize:11,lineHeight:1.6}}/>
        <button onClick={analyze} disabled={loading||!text.trim()} style={{width:'100%',padding:'11px',marginTop:14,background:'linear-gradient(135deg,#00d4b4,#0891b2)',color:'#fff',border:'none',borderRadius:9,fontSize:13,fontWeight:700,fontFamily:'inherit'}}>
          {loading?'Analysing with AI…':'◈ Analyse Document'}
        </button>
      </Card>
      <Card>
        <Label c="AI Analysis Result"/>
        {result
          ? <p style={{fontSize:13,color:'#94a3b8',lineHeight:1.8,whiteSpace:'pre-wrap',margin:0}}>{result}</p>
          : <div style={{color:'#4a6080',fontSize:13,textAlign:'center',padding:'60px 0'}}>Upload a document to get AI-powered financial insights.</div>
        }
      </Card>
    </div>
  );
}

function RiskProfileTab({ profile }) {
  const [answers, setAnswers] = useState({});
  const [result,  setResult ] = useState(null);
  const [loading, setLoading] = useState(false);
  const { chatAdvisor } = require('../services/apiService');

  const QS = [
    {id:'q1',q:'Investment time horizon?',         opts:['< 1 year','1–3 years','3–7 years','7+ years']},
    {id:'q2',q:'If portfolio drops 25%, you:',      opts:['Sell everything','Worry and wait','Hold steady','Buy more']},
    {id:'q3',q:'Investment experience:',            opts:['None','FDs & PPF only','Mutual Funds','Stocks & F&O']},
    {id:'q4',q:'Primary goal:',                     opts:['Capital safety','Steady income','Moderate growth','Aggressive wealth']},
    {id:'q5',q:'Income stability:',                 opts:['Unstable / freelance','Somewhat stable','Stable job','Very stable + growing']},
  ];

  const assess = async () => {
    const score = Object.values(answers).reduce((s,v)=>s+v,0);
    const type  = score<=7?'Conservative':score<=13?'Moderate':'Aggressive';
    setLoading(true);
    try {
      const r = await chatAdvisor({ message:`My risk assessment score is ${score}/20 (${type}). Age ${profile.age}, income ₹${profile.income}/mo, goal: ${profile.goal}. Give me specific Indian investment recommendations in 150 words.` });
      setResult({ type, score, advice: r.response });
    } catch(e) { setResult({ type, score, advice: 'Backend error: '+e.message }); }
    setLoading(false);
  };

  const COLORS = {Conservative:'#3b82f6',Moderate:'#f59e0b',Aggressive:'#ef4444'};
  const Card  = ({children,style={}}) => <div style={{background:'#0d1b2e',borderRadius:14,padding:'20px 22px',border:'1px solid #1e2d45',...style}}>{children}</div>;
  const Label = ({c}) => <div style={{fontSize:11,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:6,fontWeight:600}}>{c}</div>;

  return (
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:18}}>
      <Card>
        <Label c="Risk Profile Questionnaire"/>
        <p style={{fontSize:13,color:'#4a6080',marginBottom:20,lineHeight:1.6}}>Answer 5 questions to determine your investor profile and get AI recommendations.</p>
        {QS.map((q,qi)=>(
          <div key={q.id} style={{marginBottom:20}}>
            <div style={{fontSize:13,fontWeight:600,color:'#e2e8f0',marginBottom:10}}>{qi+1}. {q.q}</div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
              {q.opts.map((opt,oi)=>(
                <button key={oi} onClick={()=>setAnswers(a=>({...a,[q.id]:oi+1}))}
                  style={{padding:'9px 11px',borderRadius:8,fontSize:12,border:`${answers[q.id]===oi+1?2:1}px solid ${answers[q.id]===oi+1?'#00d4b4':'#1e2d45'}`,background:answers[q.id]===oi+1?'#00d4b412':'#091524',color:answers[q.id]===oi+1?'#00d4b4':'#94a3b8',textAlign:'left',lineHeight:1.4,fontFamily:'inherit',transition:'all .15s'}}>
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}
        <button onClick={assess} disabled={Object.keys(answers).length<5||loading}
          style={{width:'100%',padding:'11px',background:'linear-gradient(135deg,#00d4b4,#0891b2)',color:'#fff',border:'none',borderRadius:9,fontSize:13,fontWeight:700,fontFamily:'inherit',opacity:Object.keys(answers).length<5?.4:1}}>
          {loading?'Analysing…':'◈ Get My Risk Profile'}
        </button>
      </Card>

      <div style={{display:'flex',flexDirection:'column',gap:14}}>
        {result ? (
          <>
            <div style={{background:`linear-gradient(135deg,${COLORS[result.type]}08,${COLORS[result.type]}16)`,borderRadius:14,padding:'20px 22px',border:`1px solid ${COLORS[result.type]}33`}}>
              <Label c="Your Risk Profile"/>
              <div style={{fontSize:40,fontWeight:800,color:COLORS[result.type],letterSpacing:'-1px',marginBottom:6}}>{result.type}</div>
              <div style={{fontSize:13,color:'#64748b'}}>Score: {result.score}/20</div>
            </div>
            <Card style={{flex:1}}>
              <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:12}}>
                <span style={{color:'#00d4b4'}}>◈</span>
                <Label c="AI Recommendations"/>
              </div>
              <p style={{fontSize:13,color:'#94a3b8',lineHeight:1.8,whiteSpace:'pre-wrap',margin:0}}>{result.advice}</p>
            </Card>
          </>
        ) : (
          <Card style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
            <div style={{fontSize:48,color:'#1e2d45',marginBottom:16}}>◉</div>
            <div style={{fontSize:14,color:'#4a6080',textAlign:'center',lineHeight:1.6}}>Complete the 5 questions to unlock<br/>your personalised risk profile.</div>
          </Card>
        )}
      </div>
    </div>
  );
}
