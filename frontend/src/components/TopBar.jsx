import React, { useState, useEffect } from 'react';
import { fetchStats } from '../api';

export default function TopBar({ activeTab, setActiveTab, requestCount }) {
  const [time,  setTime]  = useState('');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString('en-GB', {hour12:false}));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const load = () => fetchStats().then(setStats).catch(()=>{});
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, []);

  const tabs = [
    { id:'dashboard', label:'Dashboard', icon:'▦' },
    { id:'rpc',       label:'RPC',       dot:'#f97316' },
    { id:'rmi',       label:'RMI',       dot:'#06b6d4' },
    { id:'grpc',      label:'gRPC',      dot:'#a855f7' },
    { id:'corba',     label:'CORBA',     dot:'#10b981' },
    { id:'compare',   label:'Compare',   icon:'⚡' },
    { id:'architecture', label:'Architecture', icon:'⊞' },
  ];

  return (
    <header style={styles.header}>
      <div style={styles.brand}>
        <div style={styles.logo}>⬡</div>
        <div>
          <div style={styles.title}>WeatherNet Distributed Monitor</div>
          <div style={styles.subtitle} className="mono">DC LAB · RPC / RMI / gRPC / CORBA</div>
        </div>
      </div>

      <nav style={styles.nav}>
        {tabs.map(t => (
          <button key={t.id} style={{...styles.tab, ...(activeTab===t.id ? styles.tabActive : {})}}
            onClick={() => setActiveTab(t.id)}>
            {t.dot && <span style={{...styles.dot, background: t.dot}} />}
            {t.icon && <span style={{marginRight:6, opacity:0.7}}>{t.icon}</span>}
            {t.label}
          </button>
        ))}
      </nav>

      <div style={styles.meta} className="mono">
        <span style={{color:'#10b981'}}>●</span>
        <span style={{marginLeft:6}}>{time}</span>
        <span style={styles.sep}>·</span>
        <span>5 stations active</span>
        <span style={styles.sep}>·</span>
        <span>{stats?.requests_total ?? 0} requests served</span>
      </div>
    </header>
  );
}

const styles = {
  header:    { display:'flex', alignItems:'center', justifyContent:'space-between',
               padding:'12px 24px', background:'#0b1120', borderBottom:'1px solid #1e2d45',
               position:'sticky', top:0, zIndex:100, gap:16 },
  brand:     { display:'flex', alignItems:'center', gap:12, flexShrink:0 },
  logo:      { fontSize:28, color:'#3b82f6', lineHeight:1 },
  title:     { fontSize:14, fontWeight:600, color:'#e2e8f0', letterSpacing:'0.01em' },
  subtitle:  { fontSize:10, color:'#475569', marginTop:1 },
  nav:       { display:'flex', gap:4, flexWrap:'wrap', justifyContent:'center' },
  tab:       { background:'transparent', border:'none', cursor:'pointer', padding:'6px 14px',
               borderRadius:6, color:'#64748b', fontSize:12, fontWeight:500,
               display:'flex', alignItems:'center', gap:4, transition:'all 0.15s' },
  tabActive: { background:'#1e3a5f', color:'#e2e8f0', border:'1px solid #2d4f7c' },
  dot:       { width:7, height:7, borderRadius:'50%', display:'inline-block' },
  meta:      { fontSize:11, color:'#475569', display:'flex', alignItems:'center', flexShrink:0 },
  sep:       { margin:'0 6px', opacity:0.4 },
};