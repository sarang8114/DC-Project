import React, { useState } from 'react';
import { fetchWeather } from '../api';

const STATIONS = [
  { id:'ST-MUM-01', name:'Mumbai'    },
  { id:'ST-DEL-02', name:'Delhi'     },
  { id:'ST-CHN-03', name:'Chennai'   },
  { id:'ST-BLR-04', name:'Bangalore' },
  { id:'ST-KOL-05', name:'Kolkata'   },
];

const PROTO_INFO = {
  rpc:   { label:'XML-RPC',          port:8080,  color:'#f97316', desc:'SimpleXMLRPCServer over HTTP · stateless · at-most-once' },
  rmi:   { label:'Java RMI',         port:1099,  color:'#06b6d4', desc:'Java Remote Method Invocation · JRMP · persistent server' },
  grpc:  { label:'gRPC / Protobuf',  port:50051, color:'#a855f7', desc:'HTTP/2 + Protocol Buffers · streaming capable' },
  corba: { label:'CORBA (Simulated)',port:9000,  color:'#10b981', desc:'IIOP over TCP · IOR resolution · ORB simulation' },
};

export default function ProtocolTab({ protocol }) {
  const [selected,  setSelected]  = useState('ST-MUM-01');
  const [data,      setData]      = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState(null);
  const [logs,      setLogs]      = useState([]);

  const info = PROTO_INFO[protocol] || {};

  const invoke = async (stationId) => {
    setLoading(true); setError(null);
    const ts = new Date().toLocaleTimeString('en-GB', {hour12:false});
    setLogs(l => [...l.slice(-19), `[${ts}] → Invoking ${info.label} for ${stationId}…`]);
    try {
      const result = await fetchWeather(protocol, stationId);
      setData(result);
      setLogs(l => [...l.slice(-19),
        `[${ts}] ← ${result.temperature}°C | ${result.humidity}% | ${result.wind_speed}km/h`]);
    } catch(e) {
      setError(e.message);
      setLogs(l => [...l.slice(-19), `[${ts}] ✗ Error: ${e.message}`]);
    } finally { setLoading(false); }
  };

  const fields = [
    ['Temperature', d => `${d.temperature} °C`],
    ['Humidity',    d => `${d.humidity} %`],
    ['Wind Speed',  d => `${d.wind_speed} km/h`],
    ['Rainfall',    d => `${d.rainfall} mm/hr`],
    ['Pressure',    d => `${d.pressure} hPa`],
    ['Timestamp',   d => d.timestamp],
  ];

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={{...styles.protoHeader, borderColor: info.color + '44'}}>
        <div>
          <div style={{...styles.protoTitle, color: info.color}}>{info.label}</div>
          <div style={styles.protoDesc} className="mono">{info.desc}</div>
          <div style={styles.protoPort} className="mono">Port: {info.port}</div>
        </div>
        <div style={{...styles.indicator, background: info.color + '22', border:`1px solid ${info.color}44`}}>
          <div style={{...styles.dot, background: info.color}} />
          <span style={{color: info.color, fontSize:12}}>Live</span>
        </div>
      </div>

      {/* Station selector */}
      <div style={styles.selector}>
        {STATIONS.map(s => (
          <button key={s.id}
            style={{...styles.sBtn, ...(selected===s.id ? {...styles.sBtnActive, borderColor: info.color, color: info.color} : {})}}
            onClick={() => setSelected(s.id)}>
            {s.name}
          </button>
        ))}
        <button style={{...styles.invokeBtn, background: info.color + '22', borderColor: info.color + '66', color: info.color}}
          onClick={() => invoke(selected)} disabled={loading}>
          {loading ? 'Calling…' : `Invoke ${info.label}`}
        </button>
      </div>

      {/* Result */}
      <div style={styles.body}>
        <div style={styles.result}>
          {error && <div style={styles.error}>⚠ {error}</div>}
          {data && (
            <table style={styles.table}>
              <tbody>
                {fields.map(([label, fn]) => (
                  <tr key={label}>
                    <td style={styles.tdKey}>{label}</td>
                    <td style={styles.tdVal} className="mono">{fn(data)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!data && !loading && !error && (
            <div style={styles.hint}>Select a station and invoke to fetch live weather data.</div>
          )}
        </div>

        {/* Call log */}
        <div style={styles.logBox}>
          <div style={styles.logTitle}>CALL LOG</div>
          <div style={styles.logContent} className="mono">
            {logs.length === 0
              ? <span style={{color:'#334155', fontStyle:'italic'}}>No calls yet.</span>
              : logs.map((l,i) => <div key={i} style={styles.logLine}>{l}</div>)
            }
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container:    { padding:'24px', maxWidth:900 },
  protoHeader:  { background:'#111827', border:'1px solid', borderRadius:10,
                  padding:'18px 22px', marginBottom:20, display:'flex',
                  justifyContent:'space-between', alignItems:'center' },
  protoTitle:   { fontSize:20, fontWeight:700, marginBottom:4 },
  protoDesc:    { fontSize:11, color:'#475569', marginBottom:2 },
  protoPort:    { fontSize:11, color:'#334155' },
  indicator:    { display:'flex', alignItems:'center', gap:6, padding:'6px 12px', borderRadius:20 },
  dot:          { width:8, height:8, borderRadius:'50%' },
  selector:     { display:'flex', gap:8, flexWrap:'wrap', marginBottom:20, alignItems:'center' },
  sBtn:         { background:'#111827', border:'1px solid #1e2d45', color:'#64748b',
                  borderRadius:6, padding:'6px 14px', fontSize:12, cursor:'pointer' },
  sBtnActive:   { background:'#0f1e35', borderWidth:1, fontWeight:600 },
  invokeBtn:    { border:'1px solid', borderRadius:6, padding:'7px 18px',
                  fontSize:12, fontWeight:600, cursor:'pointer', marginLeft:'auto' },
  body:         { display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 },
  result:       { background:'#111827', border:'1px solid #1e2d45', borderRadius:10, padding:'18px 20px' },
  error:        { color:'#ef4444', fontSize:12, marginBottom:8 },
  table:        { width:'100%', borderCollapse:'collapse' },
  tdKey:        { color:'#475569', fontSize:12, padding:'7px 0', borderBottom:'1px solid #1a2234', paddingRight:16 },
  tdVal:        { color:'#e2e8f0', fontSize:13, padding:'7px 0', borderBottom:'1px solid #1a2234' },
  hint:         { color:'#334155', fontStyle:'italic', fontSize:12 },
  logBox:       { background:'#0a0e1a', border:'1px solid #1e2d45', borderRadius:10, padding:'14px', overflow:'hidden' },
  logTitle:     { fontSize:10, letterSpacing:'0.12em', color:'#475569', fontWeight:600, marginBottom:8, textTransform:'uppercase' },
  logContent:   { fontSize:11, lineHeight:1.8, maxHeight:200, overflowY:'auto' },
  logLine:      { color:'#64748b', marginBottom:1 },
};