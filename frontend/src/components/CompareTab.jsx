import React, { useState } from 'react';
import { fetchWeatherAll } from '../api';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const STATIONS = [
  { id:'ST-MUM-01', name:'Mumbai'    },
  { id:'ST-DEL-02', name:'Delhi'     },
  { id:'ST-CHN-03', name:'Chennai'   },
  { id:'ST-BLR-04', name:'Bangalore' },
  { id:'ST-KOL-05', name:'Kolkata'   },
];
const PROTO_COLOR = { rpc:'#f97316', grpc:'#a855f7', rmi:'#06b6d4', corba:'#10b981' };

export default function CompareTab() {
  const [selected, setSelected] = useState('ST-MUM-01');
  const [data,     setData]     = useState(null);
  const [loading,  setLoading]  = useState(false);

  const load = async () => {
    setLoading(true);
    try { setData(await fetchWeatherAll(selected)); }
    catch(e) { console.error(e); }
    finally { setLoading(false); }
  };

  const protocols = ['rpc','grpc','rmi','corba'];

  // Build radar data
  const radarData = data ? [
    { metric:'Temp',     ...Object.fromEntries(protocols.map(p => [p, data.results[p]?.temperature ?? 0])) },
    { metric:'Humidity', ...Object.fromEntries(protocols.map(p => [p, data.results[p]?.humidity    ?? 0])) },
    { metric:'Wind',     ...Object.fromEntries(protocols.map(p => [p, data.results[p]?.wind_speed  ?? 0])) },
    { metric:'Pressure', ...Object.fromEntries(protocols.map(p => [p, (data.results[p]?.pressure ?? 1000) - 980])) },
  ] : [];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.title}>Protocol Comparison</div>
        <div style={styles.sub}>Compare all 4 backends for the same station simultaneously</div>
      </div>

      <div style={styles.controls}>
        {STATIONS.map(s => (
          <button key={s.id}
            style={{...styles.sBtn, ...(selected===s.id ? styles.sBtnActive : {})}}
            onClick={() => setSelected(s.id)}>{s.name}</button>
        ))}
        <button style={styles.goBtn} onClick={load} disabled={loading}>
          {loading ? 'Fetching…' : '⚡ Compare All Protocols'}
        </button>
      </div>

      {data && (
        <>
          <div style={styles.cards}>
            {protocols.map(p => {
              const d = data.results?.[p];
              const e = data.errors?.[p];
              return (
                <div key={p} style={{...styles.card, borderColor: PROTO_COLOR[p]+'66'}}>
                  <div style={{...styles.cardTitle, color: PROTO_COLOR[p]}}>{p.toUpperCase()}</div>
                  {e ? <div style={styles.err}>⚠ {e}</div> : d ? (
                    <>
                      <div style={styles.bigNum}>{d.temperature}°C</div>
                      <div style={styles.sub2} className="mono">
                        <div>💧 {d.humidity}%</div>
                        <div>💨 {d.wind_speed} km/h</div>
                        <div>🌧 {d.rainfall} mm</div>
                        <div>⏱ {d.pressure} hPa</div>
                      </div>
                    </>
                  ) : null}
                </div>
              );
            })}
          </div>

          {radarData.length > 0 && (
            <div style={styles.chart}>
              <div style={styles.chartTitle}>Multi-Protocol Data Comparison (Radar)</div>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#1e2d45" />
                  <PolarAngleAxis dataKey="metric" tick={{fill:'#64748b', fontSize:12}} />
                  {protocols.map(p => (
                    <Radar key={p} name={p.toUpperCase()} dataKey={p}
                      stroke={PROTO_COLOR[p]} fill={PROTO_COLOR[p]} fillOpacity={0.1} />
                  ))}
                  <Tooltip contentStyle={{background:'#0f1628', border:'1px solid #1e2d45',
                           borderRadius:6, color:'#e2e8f0', fontSize:11}} />
                  <Legend wrapperStyle={{fontSize:11}} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
      {!data && !loading && (
        <div style={styles.placeholder}>Select a station and click "Compare All Protocols" to see a side-by-side comparison.</div>
      )}
    </div>
  );
}

const styles = {
  container:   { padding:24 },
  header:      { marginBottom:20 },
  title:       { fontSize:20, fontWeight:700, color:'#e2e8f0', marginBottom:4 },
  sub:         { fontSize:12, color:'#475569' },
  controls:    { display:'flex', gap:8, flexWrap:'wrap', marginBottom:24, alignItems:'center' },
  sBtn:        { background:'#111827', border:'1px solid #1e2d45', color:'#64748b',
                 borderRadius:6, padding:'6px 14px', fontSize:12, cursor:'pointer' },
  sBtnActive:  { background:'#1e3a5f', border:'1px solid #3b82f6', color:'#60a5fa' },
  goBtn:       { background:'#1e3a5f', border:'1px solid #3b82f6', color:'#60a5fa',
                 borderRadius:6, padding:'7px 18px', fontSize:12, fontWeight:600, cursor:'pointer', marginLeft:'auto' },
  cards:       { display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:16, marginBottom:24 },
  card:        { background:'#111827', border:'1px solid', borderRadius:10, padding:'18px' },
  cardTitle:   { fontSize:13, fontWeight:700, marginBottom:10, fontFamily:'JetBrains Mono, monospace' },
  bigNum:      { fontSize:32, fontWeight:700, color:'#e2e8f0', marginBottom:10 },
  sub2:        { fontSize:11, color:'#64748b', display:'flex', flexDirection:'column', gap:4 },
  err:         { fontSize:11, color:'#ef4444' },
  chart:       { background:'#111827', border:'1px solid #1e2d45', borderRadius:10, padding:'20px' },
  chartTitle:  { fontSize:12, fontWeight:600, color:'#475569', marginBottom:12, textTransform:'uppercase', letterSpacing:'0.05em' },
  placeholder: { color:'#334155', fontStyle:'italic', textAlign:'center', padding:'60px 0', fontSize:13 },
};