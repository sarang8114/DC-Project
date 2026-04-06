import React, { useEffect, useRef } from 'react';
import { fetchActivity } from '../api';
import { usePolling } from '../hooks/usePolling';

const PROTO_COLOR = { RPC:'#f97316', gRPC:'#a855f7', RMI:'#06b6d4', CORBA:'#10b981' };

export default function ActivityLog() {
  const { data: logs } = usePolling(fetchActivity, 3000);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:'smooth' });
  }, [logs]);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.title}>NETWORK ACTIVITY</span>
        <span style={styles.live}>LIVE</span>
      </div>
      <div style={styles.log} className="mono">
        {(logs || []).map((entry, i) => (
          <div key={i} style={styles.entry}>
            <span style={styles.time}>[{entry.time}]</span>
            <span style={{...styles.badge, background: entry.direction==='TX' ? '#1e3a5f' : '#1a3028',
                          color: entry.direction==='TX' ? '#60a5fa' : '#34d399'}}>
              {entry.direction}
            </span>
            <span style={{...styles.protocol, color: PROTO_COLOR[entry.protocol] || '#64748b'}}>
              {entry.message}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

const styles = {
  container: { background:'#111827', border:'1px solid #1e2d45', borderRadius:10,
               height:'100%', display:'flex', flexDirection:'column' },
  header:    { display:'flex', justifyContent:'space-between', alignItems:'center',
               padding:'12px 16px', borderBottom:'1px solid #1e2d45' },
  title:     { fontSize:10, letterSpacing:'0.12em', color:'#475569', fontWeight:600, textTransform:'uppercase' },
  live:      { fontSize:10, fontWeight:700, padding:'2px 6px', borderRadius:4,
               background:'#10b98122', color:'#10b981', border:'1px solid #10b98144' },
  log:       { padding:'10px 14px', overflowY:'auto', flex:1, fontSize:11, lineHeight:1.8 },
  entry:     { display:'flex', alignItems:'flex-start', gap:8, marginBottom:2 },
  time:      { color:'#334155', flexShrink:0 },
  badge:     { fontSize:10, padding:'1px 5px', borderRadius:3, flexShrink:0, marginTop:1, fontWeight:600 },
  protocol:  { color:'#94a3b8', wordBreak:'break-word' },
};