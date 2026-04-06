import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';

const COLORS = {
  'ST-MUM-01': '#06b6d4',
  'ST-DEL-02': '#f97316',
  'ST-CHN-03': '#a855f7',
  'ST-BLR-04': '#10b981',
  'ST-KOL-05': '#eab308',
};
const NAMES = {
  'ST-MUM-01': 'Mumbai',
  'ST-DEL-02': 'Delhi',
  'ST-CHN-03': 'Chennai',
  'ST-BLR-04': 'Bangalore',
  'ST-KOL-05': 'Kolkata',
};

export default function TempChart({ history }) {
  if (!history || history.length === 0) return (
    <div style={styles.empty}>Collecting temperature history…</div>
  );

  return (
    <div style={styles.container}>
      <div style={styles.header}>Temperature Trend — Last {history.length} Readings</div>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={history} margin={{top:10, right:20, bottom:5, left:0}}>
          <CartesianGrid stroke="#1e2d45" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="tick" stroke="#334155" tick={{fontSize:10, fill:'#475569'}} />
          <YAxis stroke="#334155" tick={{fontSize:10, fill:'#475569'}} domain={['auto','auto']} />
          <Tooltip contentStyle={{background:'#0f1628', border:'1px solid #1e2d45',
                    borderRadius:6, color:'#e2e8f0', fontSize:11}}
                   labelStyle={{color:'#475569'}} />
          <Legend wrapperStyle={{fontSize:11, color:'#64748b'}} />
          {Object.keys(NAMES).map(sid => (
            <Line key={sid} type="monotone" dataKey={sid} name={NAMES[sid]}
              stroke={COLORS[sid]} strokeWidth={2} dot={{r:3, fill:COLORS[sid]}}
              activeDot={{r:5}} connectNulls />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

const styles = {
  container: { background:'#111827', border:'1px solid #1e2d45', borderRadius:10, padding:'16px 20px' },
  header:    { fontSize:12, fontWeight:600, color:'#64748b', marginBottom:12, textTransform:'uppercase', letterSpacing:'0.05em' },
  empty:     { background:'#111827', border:'1px solid #1e2d45', borderRadius:10,
               padding:'40px 20px', textAlign:'center', color:'#334155', fontStyle:'italic' },
};