import React from 'react';

const PROTO_COLOR = { RPC:'#f97316', RMI:'#06b6d4', gRPC:'#a855f7', CORBA:'#10b981' };
const MAX_MS = 150;

export default function LatencyBar({ latency }) {
  const protocols = ['RPC', 'RMI', 'gRPC', 'CORBA'];

  return (
    <div style={styles.container}>
      <div style={styles.title}>PROTOCOL LATENCY (MS)</div>
      {protocols.map(p => {
        const ms  = latency?.[p] ?? 0;
        const pct = Math.min((ms / MAX_MS) * 100, 100);
        return (
          <div key={p} style={styles.row}>
            <span style={{...styles.label, color: PROTO_COLOR[p]}}>{p}</span>
            <div style={styles.trackWrap}>
              <div style={styles.track}>
                <div style={{...styles.fill, width:`${pct}%`, background: PROTO_COLOR[p]}} />
              </div>
            </div>
            <span style={{...styles.ms, color: PROTO_COLOR[p]}} className="mono">~{ms}ms</span>
          </div>
        );
      })}
    </div>
  );
}

const styles = {
  container: { background:'#111827', border:'1px solid #1e2d45', borderRadius:10, padding:'16px 20px' },
  title:     { fontSize:10, letterSpacing:'0.12em', color:'#475569', fontWeight:600, textTransform:'uppercase', marginBottom:14 },
  row:       { display:'flex', alignItems:'center', gap:10, marginBottom:12 },
  label:     { fontSize:12, fontWeight:600, width:44, fontFamily:'JetBrains Mono, monospace' },
  trackWrap: { flex:1 },
  track:     { height:6, background:'#1e2d45', borderRadius:3, overflow:'hidden' },
  fill:      { height:'100%', borderRadius:3, transition:'width 0.6s ease' },
  ms:        { fontSize:11, width:40, textAlign:'right' },
};