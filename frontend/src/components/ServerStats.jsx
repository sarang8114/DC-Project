import React from 'react';
import { fetchStats } from '../api';
import { usePolling } from '../hooks/usePolling';

export default function ServerStats() {
  const { data: stats } = usePolling(fetchStats, 5000);

  const rows = [
    ['Uptime',         stats?.uptime          ?? '—'],
    ['Requests/min',   stats?.requests_total  ?? 0],
    ['Cache hits',     stats?.cache_hits_pct !== undefined ? stats.cache_hits_pct + '%' : '—'],
    ['Active threads', stats?.active_threads  ?? '—'],
    ['Serialization',  stats?.serialization   ?? '—'],
    ['Call semantics', stats?.call_semantics  ?? '—'],
  ];

  const highlight = { 'Cache hits': '#10b981', 'Serialization': '#3b82f6', 'Call semantics': '#a855f7' };

  return (
    <div style={styles.container}>
      <div style={styles.title}>SERVER STATS</div>
      {rows.map(([k, v]) => (
        <div key={k} style={styles.row}>
          <span style={styles.key}>{k}</span>
          <span style={{...styles.val, color: highlight[k] || '#e2e8f0'}} className="mono">{v}</span>
        </div>
      ))}
    </div>
  );
}

const styles = {
  container: { background:'#111827', border:'1px solid #1e2d45', borderRadius:10, padding:'16px 20px' },
  title:     { fontSize:10, letterSpacing:'0.12em', color:'#475569', fontWeight:600, textTransform:'uppercase', marginBottom:14 },
  row:       { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 },
  key:       { fontSize:12, color:'#64748b' },
  val:       { fontSize:12, fontWeight:500 },
};