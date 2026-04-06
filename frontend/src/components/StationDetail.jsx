import React, { useState } from 'react';
import { fetchWeatherAll } from '../api';

const PROTO_COLOR = { rpc:'#f97316', grpc:'#a855f7', rmi:'#06b6d4', corba:'#10b981' };

export default function StationDetail({ station }) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const load = async () => {
    setLoading(true); setError(null);
    try {
      const result = await fetchWeatherAll(station.station_id);
      setData(result);
    } catch(e) { setError(e.message); }
    finally { setLoading(false); }
  };

  if (!station) return (
    <div style={styles.empty}>Click a station above to view detailed readings.</div>
  );

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <div style={styles.stationName}>{station.name}</div>
          <div style={styles.stationId} className="mono">{station.station_id}</div>
        </div>
        <button style={styles.btn} onClick={load} disabled={loading}>
          {loading ? 'Fetching…' : '⟳ Fetch All Protocols'}
        </button>
      </div>
      {error && <div style={styles.error}>{error}</div>}
      {data && (
        <div style={styles.grid}>
          {['rpc','grpc','rmi','corba'].map(proto => {
            const d = data.results?.[proto];
            const e = data.errors?.[proto];
            return (
              <div key={proto} style={{...styles.protoCard, borderColor: PROTO_COLOR[proto]+'44'}}>
                <div style={{...styles.protoLabel, color: PROTO_COLOR[proto]}}>
                  {proto.toUpperCase()}
                </div>
                {e ? <div style={styles.err}>⚠ {e}</div> : d ? (
                  <>
                    <div style={styles.bigTemp}>{d.temperature}°C</div>
                    <div style={styles.details} className="mono">
                      <span>💧 {d.humidity}%</span>
                      <span>💨 {d.wind_speed} km/h</span>
                      <span>🌧 {d.rainfall} mm</span>
                      <span>⏱ {d.pressure} hPa</span>
                    </div>
                  </>
                ) : <div style={styles.nodata}>No data</div>}
              </div>
            );
          })}
        </div>
      )}
      {!data && !loading && (
        <div style={styles.hint}>Press "Fetch All Protocols" to retrieve live data from all 4 backends simultaneously.</div>
      )}
    </div>
  );
}

const styles = {
  container:   { background:'#111827', border:'1px solid #1e2d45', borderRadius:10, padding:'16px 20px' },
  empty:       { color:'#334155', fontStyle:'italic', fontSize:13, padding:'20px' },
  header:      { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 },
  stationName: { fontSize:16, fontWeight:600, color:'#e2e8f0' },
  stationId:   { fontSize:11, color:'#475569', marginTop:2 },
  btn:         { background:'#1e3a5f', border:'1px solid #2d4f7c', color:'#60a5fa', borderRadius:6,
                 padding:'6px 14px', fontSize:12, cursor:'pointer', fontWeight:500 },
  grid:        { display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 },
  protoCard:   { background:'#0f1628', border:'1px solid', borderRadius:8, padding:'14px' },
  protoLabel:  { fontSize:11, fontWeight:700, letterSpacing:'0.08em', marginBottom:8, fontFamily:'JetBrains Mono, monospace' },
  bigTemp:     { fontSize:28, fontWeight:700, color:'#e2e8f0', marginBottom:8 },
  details:     { display:'flex', flexDirection:'column', gap:3, fontSize:11, color:'#64748b' },
  err:         { fontSize:11, color:'#ef4444', marginTop:4 },
  nodata:      { fontSize:11, color:'#334155', fontStyle:'italic' },
  hint:        { color:'#334155', fontSize:12, fontStyle:'italic', marginTop:8 },
  error:       { color:'#ef4444', fontSize:12, marginBottom:8 },
};