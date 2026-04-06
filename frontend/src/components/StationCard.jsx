import React from 'react';

const TEMP_COLOR = t => t >= 38 ? '#ef4444' : t >= 35 ? '#f97316' : t >= 30 ? '#f59e0b' : '#06b6d4';
const PROTO_COLOR = { RPC:'#f97316', gRPC:'#a855f7', RMI:'#06b6d4', CORBA:'#10b981' };

export default function StationCard({ station, onClick, selected }) {
  const { name, region, temperature, humidity, wind_speed, protocol, online } = station;

  return (
    <div style={{...styles.card, ...(selected ? styles.selected : {})}} onClick={() => onClick(station)}>
      <div style={styles.top}>
        <div>
          <div style={styles.name}>{name}</div>
          <div style={styles.region}>{region || ''}</div>
        </div>
        {protocol && (
          <span style={{...styles.proto, color: PROTO_COLOR[protocol] || '#64748b',
                        borderColor:(PROTO_COLOR[protocol]||'#64748b')+'44',
                        background:(PROTO_COLOR[protocol]||'#64748b')+'11'}}>
            {protocol}
          </span>
        )}
      </div>
      <div style={{...styles.temp, color: temperature ? TEMP_COLOR(temperature) : '#475569'}}>
        {temperature !== null && temperature !== undefined ? `${temperature}°C` : '—'}
      </div>
      <div style={styles.row}>
        {humidity   !== null && humidity   !== undefined && <span>{humidity}% RH</span>}
        {wind_speed !== null && wind_speed !== undefined && <span> · {wind_speed} km/h</span>}
      </div>
      <div style={styles.status}>
        <span style={{...styles.dot, background: online ? '#10b981' : '#ef4444'}} />
        <span style={{color: online ? '#10b981' : '#ef4444', fontSize:11}}>{online ? 'Online' : 'Offline'}</span>
      </div>
    </div>
  );
}

const styles = {
  card:     { background:'#111827', border:'1px solid #1e2d45', borderRadius:10,
              padding:'18px 20px', cursor:'pointer', transition:'all 0.2s',
              ':hover': {background:'#1a2234'} },
  selected: { border:'1px solid #3b82f6', background:'#0f1e35' },
  top:      { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 },
  name:     { fontSize:14, fontWeight:600, color:'#e2e8f0' },
  region:   { fontSize:11, color:'#475569', marginTop:2 },
  proto:    { fontSize:10, fontWeight:700, padding:'2px 6px', borderRadius:4,
              border:'1px solid', fontFamily:'JetBrains Mono, monospace' },
  temp:     { fontSize:32, fontWeight:700, letterSpacing:'-0.02em', marginBottom:6 },
  row:      { fontSize:11, color:'#64748b', marginBottom:10 },
  status:   { display:'flex', alignItems:'center', gap:5 },
  dot:      { width:6, height:6, borderRadius:'50%', display:'inline-block' },
};