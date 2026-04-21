// ============================================================
// components/StockDetails.jsx
// ============================================================
import { useState } from 'react';
import StockChart from './StockChart';
import { getStockHistory } from '../services/apiService';

const fmt = n => (n||0).toLocaleString('en-IN',{maximumFractionDigits:2});

export default function StockDetails({ quote, history, onPeriodChange }) {
  const [period, setPeriod] = useState('1M');

  if (!quote) return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100%',color:'#4a6080',fontSize:13}}>
      Select a stock from the list →
    </div>
  );

  const chgColor = (quote.changePct||quote.pct||0)>=0 ? '#00d4b4' : '#ef4444';
  const chgSign  = (quote.changePct||quote.pct||0)>=0 ? '▲' : '▼';

  const periods = [
    {l:'7D', d:7},{l:'1M',d:30},{l:'3M',d:90},{l:'6M',d:180},{l:'1Y',d:365},
  ];

  const handlePeriod = async (p) => {
    setPeriod(p.l);
    if (onPeriodChange) onPeriodChange(p.d);
  };

  return (
    <div style={{display:'flex',flexDirection:'column',gap:14}}>

      {/* Header */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
        <div>
          <div style={{fontSize:20,fontWeight:800,color:'#e2e8f0',letterSpacing:'-0.5px'}}>{quote.name||quote.symbol}</div>
          <div style={{display:'flex',gap:8,marginTop:5,alignItems:'center'}}>
            <span style={{fontSize:10,padding:'2px 8px',borderRadius:8,background:'#3b82f618',color:'#3b82f6',fontWeight:700}}>{quote.symbol}</span>
            {quote.sector && <span style={{fontSize:10,padding:'2px 8px',borderRadius:8,background:'#8b5cf618',color:'#8b5cf6',fontWeight:700}}>{quote.sector}</span>}
            <span style={{fontSize:10,color:'#4a6080'}}>NSE / BSE · {quote.source==='mock'?'Simulated':'Live'}</span>
          </div>
        </div>
        <div style={{textAlign:'right'}}>
          <div style={{fontSize:26,fontWeight:800,color:'#e2e8f0',letterSpacing:'-0.5px'}}>₹{fmt(quote.price)}</div>
          <div style={{fontSize:13,fontWeight:700,color:chgColor}}>
            {chgSign} ₹{fmt(Math.abs(quote.change||0))} ({Math.abs(quote.changePct||quote.pct||0).toFixed(2)}%)
          </div>
        </div>
      </div>

      {/* Chart */}
      <div style={{background:'#091524',borderRadius:10,padding:'14px'}}>
        <div style={{display:'flex',gap:6,marginBottom:12}}>
          {periods.map(p=>(
            <button key={p.l} onClick={()=>handlePeriod(p)} style={{padding:'4px 10px',borderRadius:6,border:`1px solid ${period===p.l?'#1e2d45':'transparent'}`,background:period===p.l?'#1e2d45':'transparent',color:period===p.l?'#e2e8f0':'#4a6080',fontSize:11,fontFamily:'inherit',cursor:'pointer',fontWeight:period===p.l?700:400}}>
              {p.l}
            </button>
          ))}
        </div>
        <StockChart data={history} color={chgColor} height={130} width={460}/>
      </div>

      {/* Stats grid */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
        {[
          {l:'52W High',      v:`₹${fmt(quote.high52w||quote.high52||0)}`},
          {l:'52W Low',       v:`₹${fmt(quote.low52w||quote.low52||0)}`},
          {l:'Market Cap',    v:quote.mcap||'—'},
          {l:'Volume',        v:(quote.volume||0).toLocaleString('en-IN')},
          {l:'Open',          v:`₹${fmt(quote.open||0)}`},
          {l:'Prev Close',    v:`₹${fmt(quote.prevClose||quote.price||0)}`},
        ].map(m=>(
          <div key={m.l} style={{background:'#091524',borderRadius:9,padding:'10px 12px',border:'1px solid #1e2d45'}}>
            <div style={{fontSize:10,color:'#4a6080',marginBottom:3,fontWeight:600,textTransform:'uppercase',letterSpacing:'.5px'}}>{m.l}</div>
            <div style={{fontSize:13,fontWeight:700,color:'#e2e8f0'}}>{m.v}</div>
          </div>
        ))}
      </div>

    </div>
  );
}
