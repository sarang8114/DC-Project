import React, { useState } from 'react';
import TopBar          from './components/TopBar';
import Dashboard       from './components/Dashboard';
import ProtocolTab     from './components/ProtocolTab';
import CompareTab      from './components/CompareTab';
import ArchitectureTab from './components/ArchitectureTab';

export default function App() {
  const [tab, setTab] = useState('dashboard');

  const renderContent = () => {
    switch(tab) {
      case 'dashboard':    return <Dashboard />;
      case 'rpc':          return <ProtocolTab protocol="rpc"   />;
      case 'rmi':          return <ProtocolTab protocol="rmi"   />;
      case 'grpc':         return <ProtocolTab protocol="grpc"  />;
      case 'corba':        return <ProtocolTab protocol="corba" />;
      case 'compare':      return <CompareTab />;
      case 'architecture': return <ArchitectureTab />;
      default:             return <Dashboard />;
    }
  };

  return (
    <div style={{minHeight:'100vh', background:'#0a0e1a'}}>
      <TopBar activeTab={tab} setActiveTab={setTab} />
      <main>{renderContent()}</main>
    </div>
  );
}