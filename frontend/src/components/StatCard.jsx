import React from 'react';

export default function StatCard({ label, value, unit, sub, badge, badgeColor }) {
  const bColor = badgeColor === 'green' ? '#10b981' :
                 badgeColor === 'red'   ? '#ef4444' : '#64748b';

  return (
    <div style={styles.card}>
      <div style={styles.top}>
        <span style={styles.label}>{label}</span>
        {badge && (
          <span style={{...styles.badge, color: bColor, borderColor: bColor + '44', background: bColor + '11'}}>
            {badge}
          </span>
        )}
      </div>
      <div style={styles.value}>
        {value !== null && value !== undefined ? value : '—'}
        <span style={styles.unit}>{unit}</span>
      </div>
      <div style={styles.sub}>{sub}</div>
    </div>
  );
}

const styles = {
  card:  { background:'#111827', border:'1px solid #1e2d45', borderRadius:10,
           padding:'20px 24px', flex:1, minWidth:180 },
  top:   { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 },
  label: { fontSize:10, letterSpacing:'0.12em', color:'#475569', fontWeight:600, textTransform:'uppercase' },
  badge: { fontSize:10, fontWeight:700, padding:'2px 7px', borderRadius:4,
           border:'1px solid', fontFamily:'JetBrains Mono, monospace', letterSpacing:'0.05em' },
  value: { fontSize:36, fontWeight:700, color:'#e2e8f0', letterSpacing:'-0.02em', lineHeight:1.1, marginBottom:8 },
  unit:  { fontSize:16, fontWeight:400, color:'#64748b', marginLeft:2 },
  sub:   { fontSize:12, color:'#475569' },
};