import React from 'react';

export default function ArchitectureTab() {
  return (
    <div style={styles.container}>
      <div style={styles.title}>System Architecture</div>
      <div style={styles.subtitle}>Layered Distributed Communication Model</div>

      {/* Layer diagram */}
      <div style={styles.layers}>
        {[
          { label:'Application Layer', color:'#3b82f6', items:['React Dashboard', 'Weather Monitor', 'Research Apps', 'Mobile Clients'] },
          { label:'Middleware Layer',  color:'#a855f7', items:['XML-RPC (Port 8080)', 'gRPC (Port 50051)', 'Java RMI (Port 1099)', 'CORBA Sim (Port 9000)'] },
          { label:'Proxy / Bridge',   color:'#f97316', items:['Flask Unified Proxy (Port 5050)', 'RMI REST Bridge (Port 8081)', 'CORS Handler', 'Latency Tracker'] },
          { label:'Transport Layer',  color:'#06b6d4', items:['TCP/IP', 'HTTP/1.1', 'HTTP/2', 'IIOP (Simulated)'] },
          { label:'Network Layer',    color:'#10b981', items:['IP Routing', 'Load Balancer', 'Request Router', 'At-most-once Semantics'] },
          { label:'Physical Layer',   color:'#eab308', items:['Weather Sensors', 'Microcontrollers', 'Server Hardware', 'Network Devices'] },
        ].map((layer, i) => (
          <div key={i} style={{...styles.layer, borderColor: layer.color + '44'}}>
            <div style={{...styles.layerLabel, color: layer.color, borderRightColor: layer.color + '44'}}>
              {layer.label}
            </div>
            <div style={styles.items}>
              {layer.items.map((item, j) => (
                <div key={j} style={{...styles.item, borderColor: layer.color + '33', color: layer.color}}>
                  {item}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Protocol details */}
      <div style={styles.protoGrid}>
        {[
          { proto:'XML-RPC',  port:8080,  lang:'Python',      model:'Stateless',  serialization:'XML',       semantics:'At-most-once', color:'#f97316' },
          { proto:'gRPC',     port:50051, lang:'Python',      model:'Streaming',  serialization:'Protobuf',  semantics:'At-most-once', color:'#a855f7' },
          { proto:'Java RMI', port:1099,  lang:'Java',        model:'Stateful',   serialization:'Java Ser',  semantics:'At-most-once', color:'#06b6d4' },
          { proto:'CORBA',    port:9000,  lang:'Python(sim)', model:'Object Ref', serialization:'CDR/IIOP',  semantics:'At-most-once', color:'#10b981' },
        ].map(p => (
          <div key={p.proto} style={{...styles.protoCard, borderColor: p.color + '44'}}>
            <div style={{...styles.protoName, color: p.color}}>{p.proto}</div>
            <table style={styles.ptable}>
              <tbody>
                {[['Port', p.port],['Language', p.lang],['Model', p.model],
                  ['Serialization', p.serialization],['Semantics', p.semantics]].map(([k,v]) => (
                  <tr key={k}>
                    <td style={styles.ptdK}>{k}</td>
                    <td style={styles.ptdV} className="mono">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container:  { padding:24 },
  title:      { fontSize:22, fontWeight:700, color:'#e2e8f0', marginBottom:4 },
  subtitle:   { fontSize:12, color:'#475569', marginBottom:24 },
  layers:     { display:'flex', flexDirection:'column', gap:8, marginBottom:32 },
  layer:      { display:'flex', alignItems:'stretch', background:'#111827', border:'1px solid', borderRadius:8, overflow:'hidden' },
  layerLabel: { fontSize:11, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.08em',
                padding:'12px 16px', minWidth:160, borderRight:'1px solid', display:'flex', alignItems:'center' },
  items:      { display:'flex', flexWrap:'wrap', gap:8, padding:'10px 16px', alignItems:'center' },
  item:       { fontSize:11, padding:'3px 10px', borderRadius:4, border:'1px solid', background:'transparent',
                fontFamily:'JetBrains Mono, monospace' },
  protoGrid:  { display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:16 },
  protoCard:  { background:'#111827', border:'1px solid', borderRadius:10, padding:'18px' },
  protoName:  { fontSize:15, fontWeight:700, marginBottom:12, fontFamily:'JetBrains Mono, monospace' },
  ptable:     { width:'100%', borderCollapse:'collapse' },
  ptdK:       { fontSize:11, color:'#475569', padding:'5px 0', borderBottom:'1px solid #1a2234', paddingRight:12 },
  ptdV:       { fontSize:11, color:'#94a3b8', padding:'5px 0', borderBottom:'1px solid #1a2234' },
};