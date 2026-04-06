import React, { useState, useEffect, useCallback, useRef } from 'react';
import { fetchDashboard, fetchLatency } from '../api';
import StatCard     from './StatCard';
import StationCard  from './StationCard';
import StationDetail from './StationDetail';
import ActivityLog  from './ActivityLog';
import TempChart    from './TempChart';
import LatencyBar   from './LatencyBar';
import ServerStats  from './ServerStats';

const STATION_REGIONS = {
  'ST-MUM-01':'Maharashtra', 'ST-DEL-02':'NCR Region',
  'ST-CHN-03':'Tamil Nadu',  'ST-BLR-04':'Karnataka', 'ST-KOL-05':'West Bengal',
};

export default function Dashboard() {
  const [stations,  setStations]  = useState([]);
  const [selected,  setSelected]  = useState(null);
  const [latency,   setLatency]   = useState({});
  const [history,   setHistory]   = useState([]);   // [{tick, ST-MUM-01, ...}]
  const tickRef = useRef(0);

  const loadDashboard = useCallback(async () => {
    try {
      const data = await fetchDashboard();
      const withRegion = data.map(s => ({ ...s, region: STATION_REGIONS[s.station_id] || '' }));
      setStations(withRegion);

      // Append to history
      tickRef.current += 1;
      const entry = { tick: `T-${tickRef.current}` };
      withRegion.forEach(s => { if (s.temperature) entry[s.station_id] = s.temperature; });
      setHistory(h => [...h.slice(-11), entry]);
    } catch(e) { console.error('Dashboard load error:', e); }
  }, []);

  const loadLatency = useCallback(async () => {
    try { setLatency(await fetchLatency()); } catch(e) {}
  }, []);

  useEffect(() => {
    loadDashboard(); loadLatency();
    const d = setInterval(loadDashboard, 15000);
    const l = setInterval(loadLatency,   5000);
    return () => { clearInterval(d); clearInterval(l); };
  }, [loadDashboard, loadLatency]);

  // Compute averages
  const online = stations.filter(s => s.online && s.temperature !== null);
  const avg = key => online.length ? Math.round(online.reduce((a,s) => a + (s[key]||0), 0) / online.length * 10) / 10 : null;

  const avgTemp  = avg('temperature');
  const avgHum   = avg('humidity');
  const avgWind  = avg('wind_speed');
  const avgPress = avg('pressure');

  // Rainfall readings across stations for bar display
  const rainfallData = stations.map(s => ({
    name: s.name, rainfall: s.rainfall ?? 0
  }));

  return (
    <div style={styles.page}>
      {/* Stat cards */}
      <div style={styles.statRow}>
        <StatCard label="Avg Temperature" value={avgTemp}  unit="°C"  sub="Across all stations" badge="+1.2°" badgeColor="green" />
        <StatCard label="Avg Humidity"    value={avgHum}   unit="%"   sub="Relative humidity"   badge="STABLE" badgeColor="green" />
        <StatCard label="Avg Wind Speed"  value={avgWind}  unit="km/h" sub="Measured at 10m height" badge="-0.3" badgeColor="red" />
        <StatCard label="Avg Pressure"    value={avgPress} unit=" hPa" sub="Atmospheric pressure" badge="STABLE" badgeColor="green" />
      </div>

      {/* Station network */}
      <div style={styles.sectionTitle}>Weather Stations Network</div>
      <div style={styles.stationGrid}>
        {stations.map(s => (
          <StationCard key={s.station_id} station={s} selected={selected?.station_id === s.station_id}
            onClick={setSelected} />
        ))}
      </div>

      {/* Detail + Activity */}
      <div style={styles.midRow}>
        <div style={{flex:1.1}}>
          <div style={styles.sectionLabel}>STATION DETAIL</div>
          <StationDetail station={selected} />
        </div>
        <div style={{flex:1}}>
          <ActivityLog />
        </div>
      </div>

      {/* Temp chart */}
      <TempChart history={history} />

      {/* Bottom row */}
      <div style={styles.bottomRow}>
        <div style={{flex:1}}>
          <LatencyBar latency={latency} />
        </div>
        <div style={{flex:2}}>
          <div style={styles.rainfallBox}>
            <div style={styles.sectionLabel}>RAINFALL (MM/HR)</div>
            <div style={styles.rfBars}>
              {rainfallData.map(r => (
                <div key={r.name} style={styles.rfCol}>
                  <div style={styles.rfBarWrap}>
                    <div style={{...styles.rfBar, height: Math.max(r.rainfall * 40, r.rainfall > 0 ? 4 : 0)}} />
                  </div>
                  <div style={styles.rfLabel}>{r.name.slice(0,3)}</div>
                  <div style={styles.rfVal} className="mono">{r.rainfall}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{flex:1}}>
          <ServerStats />
        </div>
      </div>
    </div>
  );
}

const styles = {
  page:         { padding:'20px 24px', display:'flex', flexDirection:'column', gap:20 },
  statRow:      { display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:16 },
  sectionTitle: { fontSize:13, fontWeight:600, color:'#64748b', letterSpacing:'0.03em' },
  sectionLabel: { fontSize:10, letterSpacing:'0.12em', color:'#475569', fontWeight:600,
                  textTransform:'uppercase', marginBottom:10 },
  stationGrid:  { display:'grid', gridTemplateColumns:'repeat(5, 1fr)', gap:14 },
  midRow:       { display:'flex', gap:16, alignItems:'stretch' },
  bottomRow:    { display:'flex', gap:16, alignItems:'stretch' },
  rainfallBox:  { background:'#111827', border:'1px solid #1e2d45', borderRadius:10, padding:'16px 20px' },
  rfBars:       { display:'flex', gap:16, alignItems:'flex-end', height:80, paddingTop:8 },
  rfCol:        { display:'flex', flexDirection:'column', alignItems:'center', flex:1 },
  rfBarWrap:    { height:60, display:'flex', alignItems:'flex-end', width:'100%', justifyContent:'center' },
  rfBar:        { width:24, background:'#3b82f6', borderRadius:'3px 3px 0 0', transition:'height 0.4s ease' },
  rfLabel:      { fontSize:10, color:'#475569', marginTop:4 },
  rfVal:        { fontSize:11, color:'#64748b' },
};