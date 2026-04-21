// ============================================================
// components/SipCalculator.jsx
// ============================================================
import { useState } from 'react';

const fmt  = n => new Intl.NumberFormat('en-IN',{maximumFractionDigits:0}).format(n||0);
const fmtC = n => { if(!n)return'₹0'; if(n>=1e7)return`₹${(n/1e7).toFixed(2)} Cr`; if(n>=1e5)return`₹${(n/1e5).toFixed(2)} L`; return`₹${fmt(n)}`; };

function sipFV(m,r,y){ const mr=r/100/12,n=y*12; return mr===0?m*n:m*((Math.pow(1+mr,n)-1)/mr)*(1+mr); }

const Label = ({c}) => <div style={{fontSize:11,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:5,fontWeight:600}}>{c}</div>;
const Input = ({style={},...p}) => <input {...p} style={{width:'100%',padding:'9px 12px',background:'#091524',border:'1px solid #1e2d45',borderRadius:8,color:'#e2e8f0',fontSize:13,outline:'none',boxSizing:'border-box',fontFamily:'inherit',...style}}/>;

const FUNDS = [
  {name:'Mirae Asset Large Cap Fund',     cat:'Large Cap', ret:'12–14%', rating:'★★★★★', tag:'Stable'},
  {name:'Parag Parikh Flexi Cap Fund',    cat:'Flexi Cap', ret:'14–16%', rating:'★★★★★', tag:'Popular'},
  {name:'Axis ELSS Tax Saver',            cat:'ELSS',      ret:'13–15%', rating:'★★★★',  tag:'Tax Saving'},
  {name:'Nippon India Small Cap Fund',    cat:'Small Cap', ret:'16–20%', rating:'★★★★',  tag:'High Growth'},
  {name:'SBI Nifty 50 Index Fund',        cat:'Index',     ret:'10–12%', rating:'★★★★★', tag:'Passive'},
  {name:'HDFC Mid-Cap Opportunities Fund',cat:'Mid Cap',   ret:'14–17%', rating:'★★★★',  tag:'Growth'},
  {name:'Quant Tax Plan (ELSS)',          cat:'ELSS',      ret:'18–22%', rating:'★★★★',  tag:'High Return'},
  {name:'UTI Nifty Next 50 Index Fund',   cat:'Index',     ret:'11–13%', rating:'★★★★',  tag:'Diversified'},
];

export default function SipCalculator() {
  const [sip, setSip] = useState({ amount:5000, rate:12, years:10 });
  const f = k => e => setSip(p=>({...p,[k]:+e.target.value}));

  const fv       = Math.round(sipFV(sip.amount, sip.rate, sip.years));
  const invested = sip.amount * sip.years * 12;
  const gains    = fv - invested;
  const cagr     = ((Math.pow(fv/invested, 1/sip.years)-1)*100).toFixed(2);

  // Bar chart data
  const barMax = sip.years;
  const barPts = Array.from({length:Math.min(barMax,10)},(_,i)=>{
    const y = Math.round(1 + (i/(Math.min(barMax,10)-1))*(barMax-1));
    return { y, v: sipFV(sip.amount,sip.rate,y) };
  });
  const barMax2 = Math.max(...barPts.map(b=>b.v));

  return (
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>

      {/* Left – Calculator */}
      <div style={{display:'flex',flexDirection:'column',gap:14}}>
        <div style={{background:'#0d1b2e',borderRadius:14,padding:'20px',border:'1px solid #1e2d45'}}>
          <div style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:18}}>SIP Calculator</div>

          <div style={{marginBottom:18}}>
            <Label c="Monthly SIP Amount"/>
            <Input type="number" value={sip.amount} onChange={f('amount')} min={500} step={500}/>
          </div>

          <div style={{marginBottom:18}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
              <Label c="Expected Annual Return"/>
              <span style={{fontSize:14,fontWeight:700,color:'#00d4b4'}}>{sip.rate}%</span>
            </div>
            <input type="range" min={5} max={25} step={0.5} value={sip.rate} onChange={f('rate')} style={{width:'100%',accentColor:'#00d4b4'}}/>
            <div style={{display:'flex',justifyContent:'space-between',marginTop:4}}>
              <span style={{fontSize:10,color:'#4a6080'}}>5%</span>
              <span style={{fontSize:10,color:'#4a6080'}}>25%</span>
            </div>
          </div>

          <div style={{marginBottom:20}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
              <Label c="Investment Duration"/>
              <span style={{fontSize:14,fontWeight:700,color:'#00d4b4'}}>{sip.years} yrs</span>
            </div>
            <input type="range" min={1} max={30} value={sip.years} onChange={f('years')} style={{width:'100%',accentColor:'#00d4b4'}}/>
            <div style={{display:'flex',justifyContent:'space-between',marginTop:4}}>
              <span style={{fontSize:10,color:'#4a6080'}}>1 yr</span>
              <span style={{fontSize:10,color:'#4a6080'}}>30 yrs</span>
            </div>
          </div>

          {/* Result pills */}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginTop:4}}>
            {[
              {l:'Total Invested',v:fmtC(invested),c:'#3b82f6'},
              {l:'Est. Returns',  v:fmtC(gains),   c:'#00d4b4'},
              {l:'Future Value',  v:fmtC(fv),       c:'#f59e0b'},
              {l:'CAGR',          v:`${cagr}%`,      c:'#8b5cf6'},
            ].map(r=>(
              <div key={r.l} style={{background:'#091524',borderRadius:10,padding:'12px 14px',border:'1px solid #1e2d45'}}>
                <Label c={r.l}/>
                <div style={{fontSize:16,fontWeight:700,color:r.c}}>{r.v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Growth chart */}
        <div style={{background:'#0d1b2e',borderRadius:14,padding:'18px 20px',border:'1px solid #1e2d45'}}>
          <div style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:14}}>Growth Projection</div>
          <div style={{display:'flex',alignItems:'flex-end',gap:5,height:80}}>
            {barPts.map((b,i)=>(
              <div key={i} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:3}}>
                <div title={fmtC(b.v)} style={{width:'100%',height:`${(b.v/barMax2)*68}px`,background:'linear-gradient(180deg,#00d4b4,#00d4b455)',borderRadius:'3px 3px 0 0',transition:'height .5s ease'}}/>
                <span style={{fontSize:9,color:'#4a6080'}}>Y{b.y}</span>
              </div>
            ))}
          </div>
          <div style={{marginTop:10,fontSize:11,color:'#4a6080'}}>
            ₹{fmt(sip.amount)}/mo @ {sip.rate}% p.a. for {sip.years} years → <strong style={{color:'#00d4b4'}}>{fmtC(fv)}</strong>
          </div>
        </div>
      </div>

      {/* Right – Fund recommendations */}
      <div style={{background:'#0d1b2e',borderRadius:14,padding:'20px',border:'1px solid #1e2d45',overflowY:'auto'}}>
        <div style={{fontSize:11,fontWeight:700,color:'#4a6080',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:16}}>Top SIP Fund Categories (India)</div>
        {FUNDS.map((f,i)=>(
          <div key={i} style={{padding:'13px 14px',background:'#091524',border:'1px solid #1e2d45',borderRadius:10,marginBottom:10}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
              <div style={{flex:1,marginRight:10}}>
                <div style={{fontSize:12,fontWeight:700,color:'#e2e8f0',marginBottom:3}}>{f.name}</div>
                <div style={{fontSize:10,color:'#4a6080'}}>{f.cat} · {f.rating}</div>
              </div>
              <div style={{textAlign:'right',flexShrink:0}}>
                <div style={{fontSize:12,fontWeight:700,color:'#00d4b4',marginBottom:4}}>{f.ret}</div>
                <span style={{fontSize:9,padding:'2px 8px',borderRadius:8,background:'#00d4b412',color:'#00d4b4',fontWeight:700}}>{f.tag}</span>
              </div>
            </div>
          </div>
        ))}
        <div style={{marginTop:14,padding:'12px 14px',background:'#f59e0b12',border:'1px solid #f59e0b33',borderRadius:10}}>
          <div style={{fontSize:10,color:'#f59e0b',fontWeight:700,marginBottom:4}}>⚠ Disclaimer</div>
          <div style={{fontSize:10,color:'#94a3b8',lineHeight:1.6}}>Mutual fund investments are subject to market risks. Past performance is not indicative of future results. Please consult a SEBI-registered advisor before investing.</div>
        </div>
      </div>

    </div>
  );
}
