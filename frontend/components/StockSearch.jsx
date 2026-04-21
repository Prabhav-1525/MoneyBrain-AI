// ============================================================
// components/StockSearch.jsx
// ============================================================
import { useState, useEffect } from 'react';
import { searchStocks } from '../services/apiService';

const SECTORS = ['All','Banking','IT','Auto','Pharma','Energy','NBFC'];

export default function StockSearch({ selected, onSelect, prices }) {
  const [query,    setQuery  ] = useState('');
  const [results,  setResults] = useState([]);
  const [filter,   setFilter ] = useState('All');

  useEffect(()=>{
    const t = setTimeout(async()=>{
      try { const r = await searchStocks(query); setResults(r); } catch{}
    },300);
    return()=>clearTimeout(t);
  },[query]);

  const shown = results.filter(s => filter==='All' || s.sector===filter);

  return (
    <div style={{height:'100%',display:'flex',flexDirection:'column',gap:10}}>
      {/* Search box */}
      <input
        value={query} onChange={e=>setQuery(e.target.value)}
        placeholder="Search stocks… (RELIANCE, TCS, HDFC)"
        style={{width:'100%',padding:'9px 12px',background:'#091524',border:'1px solid #1e2d45',borderRadius:8,color:'#e2e8f0',fontSize:12,outline:'none',fontFamily:'inherit',boxSizing:'border-box'}}
      />

      {/* Sector pills */}
      <div style={{display:'flex',flexWrap:'wrap',gap:5}}>
        {SECTORS.map(s=>(
          <button key={s} onClick={()=>setFilter(s)} style={{padding:'3px 9px',borderRadius:6,border:'none',fontSize:10,fontWeight:600,fontFamily:'inherit',background:filter===s?'#00d4b4':'#1e2d45',color:filter===s?'#000':'#64748b',cursor:'pointer'}}>
            {s}
          </button>
        ))}
      </div>

      {/* Stock list */}
      <div style={{flex:1,overflowY:'auto'}}>
        {shown.length===0 && <div style={{fontSize:12,color:'#4a6080',textAlign:'center',paddingTop:20}}>No results. Try "RELIANCE" or "TCS".</div>}
        {shown.map(s=>{
          const livePrice = prices?.[s.symbol] || s.price;
          return (
            <div key={s.symbol} onClick={()=>onSelect(s.symbol)}
              style={{padding:'10px 10px',borderRadius:9,cursor:'pointer',background:selected===s.symbol?'#00d4b412':'transparent',border:`1px solid ${selected===s.symbol?'#00d4b433':'transparent'}`,marginBottom:3,transition:'all .15s'}}
            >
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <div>
                  <div style={{fontSize:12,fontWeight:700,color:'#e2e8f0'}}>{s.symbol.replace('.BSE','')}</div>
                  <div style={{fontSize:10,color:'#4a6080'}}>{s.sector}</div>
                </div>
                <div style={{textAlign:'right'}}>
                  <div style={{fontSize:12,fontWeight:700,color:'#e2e8f0'}}>₹{(livePrice||0).toLocaleString('en-IN',{maximumFractionDigits:2})}</div>
                  <span style={{fontSize:10,fontWeight:700,color:s.changePct>=0?'#00d4b4':'#ef4444'}}>{s.changePct>=0?'▲':'▼'} {Math.abs(s.changePct).toFixed(2)}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
