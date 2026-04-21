// ============================================================
// components/ChatbotAdvisor.jsx  –  AI chat interface
// ============================================================
import { useState, useRef, useEffect } from 'react';
import { chatAdvisor } from '../services/apiService';

const QUICK = [
  'Best SIP funds for 2025 in India?',
  'How to save tax under Section 80C?',
  'NPS vs PPF vs ELSS – which is better?',
  'How to start investing in NSE stocks?',
  'What emergency fund size do I need?',
  'Explain SWP vs SIP withdrawal strategy.',
];

export default function ChatbotAdvisor({ profile }) {
  const [msgs,     setMsgs   ] = useState([{ role:'assistant', text:'Namaste! 🙏 I\'m MoneyBrain AI, your personal Indian financial advisor. Ask me anything about SIPs, mutual funds, stocks, loans, or tax planning.' }]);
  const [input,    setInput  ] = useState('');
  const [loading,  setLoading] = useState(false);
  const [history,  setHistory] = useState([]);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior:'smooth' }); }, [msgs]);

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg) return;
    setInput('');
    setMsgs(m => [...m, { role:'user', text:msg }]);
    setLoading(true);

    try {
      const res = await chatAdvisor({ message:msg, history });
      setMsgs(m => [...m, { role:'assistant', text:res.response }]);
      setHistory(h => [...h, { role:'user', content:msg }, { role:'assistant', content:res.response }].slice(-8));
    } catch (e) {
      setMsgs(m => [...m, { role:'assistant', text:`Error: ${e.message}. Ensure the backend is running.` }]);
    }
    setLoading(false);
  };

  const Inp = {width:'100%',padding:'10px 13px',background:'#091524',border:'1px solid #1e2d45',borderRadius:8,color:'#e2e8f0',fontSize:13,outline:'none',boxSizing:'border-box',fontFamily:'inherit'};

  return (
    <div style={{display:'grid',gridTemplateColumns:'1fr 290px',gap:16,height:'calc(100vh - 120px)'}}>

      {/* Chat window */}
      <div style={{background:'#0d1b2e',borderRadius:14,border:'1px solid #1e2d45',display:'flex',flexDirection:'column',overflow:'hidden',padding:'18px 18px 14px'}}>
        <div style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:14}}>Chat with AI Financial Advisor</div>

        <div style={{flex:1,overflowY:'auto',display:'flex',flexDirection:'column',gap:12,paddingRight:2}}>
          {msgs.map((m,i)=>(
            <div key={i} style={{display:'flex',gap:9,flexDirection:m.role==='user'?'row-reverse':'row',alignItems:'flex-start'}}>
              <div style={{width:30,height:30,borderRadius:'50%',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,color:'#fff',background:m.role==='user'?'#1e40af':'linear-gradient(135deg,#00d4b4,#0891b2)'}}>
                {m.role==='user'?'U':'◈'}
              </div>
              <div style={{maxWidth:'76%',padding:'10px 13px',borderRadius:m.role==='user'?'13px 3px 13px 13px':'3px 13px 13px 13px',background:m.role==='user'?'#1e3a5f':'#1a2d44',fontSize:12,color:'#e2e8f0',lineHeight:1.75,whiteSpace:'pre-wrap'}}>
                {m.text}
              </div>
            </div>
          ))}

          {loading && (
            <div style={{display:'flex',gap:9,alignItems:'center'}}>
              <div style={{width:30,height:30,borderRadius:'50%',background:'linear-gradient(135deg,#00d4b4,#0891b2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11}}>◈</div>
              <div style={{padding:'10px 13px',borderRadius:'3px 13px 13px 13px',background:'#1a2d44',fontSize:12,color:'#4a6080'}}>Thinking…</div>
            </div>
          )}
          <div ref={endRef}/>
        </div>

        <div style={{display:'flex',gap:9,marginTop:12}}>
          <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Ask about SIPs, stocks, tax saving, loans…" style={Inp}/>
          <button onClick={()=>send()} disabled={loading||!input.trim()} style={{padding:'10px 18px',background:'linear-gradient(135deg,#00d4b4,#0891b2)',color:'#fff',border:'none',borderRadius:9,fontSize:12,fontWeight:700,fontFamily:'inherit',whiteSpace:'nowrap'}}>
            Send →
          </button>
        </div>
      </div>

      {/* Right sidebar */}
      <div style={{display:'flex',flexDirection:'column',gap:14}}>
        <div style={{background:'#0d1b2e',borderRadius:14,border:'1px solid #1e2d45',padding:'16px 14px'}}>
          <div style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:12}}>Quick Questions</div>
          {QUICK.map((q,i)=>(
            <button key={i} onClick={()=>send(q)} style={{display:'block',width:'100%',textAlign:'left',padding:'8px 10px',background:'#091524',border:'1px solid #1e2d45',borderRadius:8,color:'#94a3b8',fontSize:11,marginBottom:7,fontFamily:'inherit',lineHeight:1.4}}>
              {q}
            </button>
          ))}
        </div>

        <div style={{background:'#0d1b2e',borderRadius:14,border:'1px solid #1e2d45',padding:'16px 14px'}}>
          <div style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:12}}>Your Profile</div>
          {[['Income',`₹${(profile?.income||0).toLocaleString('en-IN')}`],['Savings',`₹${(profile?.savings||0).toLocaleString('en-IN')}`],['Risk',profile?.riskTolerance||'—'],['Goal',profile?.goal||'—'],['Age',profile?.age||'—']].map(([k,v])=>(
            <div key={k} style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
              <span style={{fontSize:12,color:'#4a6080'}}>{k}</span>
              <span style={{fontSize:12,fontWeight:700,color:'#00d4b4',textTransform:'capitalize'}}>{v}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
