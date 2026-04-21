// ============================================================
// components/StockChart.jsx  –  SVG sparkline price chart
// ============================================================
export default function StockChart({ data = [], color = '#00d4b4', height = 120, width = 500 }) {
  if (!data.length) return <div style={{height,display:'flex',alignItems:'center',justifyContent:'center',color:'#4a6080',fontSize:12}}>Loading chart…</div>;

  const prices = data.map(d => d.close);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const pad = { top:8, bottom:24, left:4, right:4 };
  const W = width - pad.left - pad.right;
  const H = height - pad.top - pad.bottom;

  const xs = prices.map((_,i) => pad.left + (i/(prices.length-1))*W);
  const ys = prices.map(p   => pad.top  + (1-(p-min)/range)*H);

  const linePath = xs.map((x,i)=>`${i?'L':'M'}${x},${ys[i]}`).join(' ');
  const areaPath = `${linePath} L${xs[xs.length-1]},${pad.top+H} L${xs[0]},${pad.top+H} Z`;

  // X-axis labels (first, middle, last)
  const labelIdxs = [0, Math.floor((data.length-1)/2), data.length-1];

  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet" style={{overflow:'visible'}}>
      <defs>
        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={color} stopOpacity="0.25"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>

      {/* Grid lines */}
      {[0,0.5,1].map((t,i)=>(
        <line key={i} x1={pad.left} y1={pad.top+t*H} x2={pad.left+W} y2={pad.top+t*H} stroke="#1e2d45" strokeWidth={0.5}/>
      ))}

      {/* Y-axis labels */}
      {[0,0.5,1].map((t,i)=>(
        <text key={i} x={2} y={pad.top+t*H+4} fill="#4a6080" fontSize={8} textAnchor="start">
          ₹{Math.round(max - t*range).toLocaleString('en-IN')}
        </text>
      ))}

      {/* Area fill */}
      <path d={areaPath} fill="url(#chartGrad)"/>

      {/* Price line */}
      <path d={linePath} fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"/>

      {/* Dots at start & end */}
      <circle cx={xs[0]}             cy={ys[0]}             r={3} fill={color}/>
      <circle cx={xs[xs.length-1]}   cy={ys[ys.length-1]}   r={4} fill={color}/>

      {/* X-axis date labels */}
      {labelIdxs.map(i=>(
        <text key={i} x={xs[i]} y={height-4} fill="#4a6080" fontSize={8} textAnchor="middle">
          {data[i]?.date?.slice(5)||''}
        </text>
      ))}
    </svg>
  );
}
