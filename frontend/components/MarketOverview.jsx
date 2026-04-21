// ============================================================
// components/MarketOverview.jsx  –  Gainers, losers, indices
// ============================================================
import { useState, useEffect } from 'react';
import { getMarketIndices, getTopGainers, getTopLosers } from '../services/apiService';

const Badge = ({up, v}) => (
  <span style={{fontSize:11,fontWeight:700,color:up?'#00d4b4':'#ef4444'}}>
    {up?'▲':'▼'} {Math.abs(v).toFixed(2)}%
  </span>
);

export default function MarketOverview({ onSelect }) {
  const [indices, setIndices] = useState([]);
  const [gainers, setGainers] = useState([]);
  const [losers,  setLosers ] = useState([]);

  useEffect(()=>{
    Promise.all([getMarketIndices(), getTopGainers(), getTopLosers()]).then(([i,g,l])=>{
      setIndices(i); setGainers(g); setLosers(l);
    }).catch(()=>{});
  },[]);

  // Tick indices every 5s
  useEffect(()=>{
    const t = setInterval(()=>{
      setIndices(prev=>prev.map(i=>({...i, value:+(i.value*(1+(Math.random()-.5)*.001)).toFixed(2)})));
    },5000);
    return()=>clearInterval(t);
  },[]);

  const Row = ({s, onClick})=>(
    <div onClick={()=>onClick&&onClick(s.symbol)} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #1e2d45',cursor:onClick?'pointer':'default'}}>
      <div>
        <div style={{fontSize:12,fontWeight:700,color:'#e2e8f0'}}>{s.symbol?.replace('.BSE','')}</div>
        <div style={{fontSize:10,color:'#4a6080'}}>{s.sector}</div>
      </div>
      <div style={{textAlign:'right'}}>
        <div style={{fontSize:12,fontWeight:700,color:'#e2e8f0'}}>₹{(s.price||0).toLocaleString('en-IN',{maximumFractionDigits:2})}</div>
        <Badge up={s.changePct>=0} v={s.changePct}/>
      </div>
    </div>
  );

  return (
    <div style={{display:'flex',flexDirection:'column',gap:14}}>

      {/* Indices */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10}}>
        {indices.map(idx=>(
          <div key={idx.id} style={{background:'#091524',borderRadius:10,padding:'12px 14px',border:'1px solid #1e2d45'}}>
            <div style={{fontSize:10,color:'#4a6080',fontWeight:600,textTransform:'uppercase',marginBottom:4}}>{idx.name}</div>
            <div style={{fontSize:16,fontWeight:800,color:'#e2e8f0'}}>{idx.value.toLocaleString('en-IN',{maximumFractionDigits:0})}</div>
            <Badge up={idx.pct>=0} v={idx.pct}/>
          </div>
        ))}
      </div>

      {/* Gainers */}
      <div style={{background:'#0d1b2e',borderRadius:12,padding:'14px 14px',border:'1px solid #1e2d45'}}>
        <div style={{fontSize:11,fontWeight:700,color:'#00d4b4',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:10}}>▲ Top Gainers</div>
        {gainers.map(s=><Row key={s.symbol} s={s} onClick={onSelect}/>)}
      </div>

      {/* Losers */}
      <div style={{background:'#0d1b2e',borderRadius:12,padding:'14px 14px',border:'1px solid #1e2d45'}}>
        <div style={{fontSize:11,fontWeight:700,color:'#ef4444',textTransform:'uppercase',letterSpacing:'.7px',marginBottom:10}}>▼ Top Losers</div>
        {losers.map(s=><Row key={s.symbol} s={s} onClick={onSelect}/>)}
      </div>

    </div>
  );
}
