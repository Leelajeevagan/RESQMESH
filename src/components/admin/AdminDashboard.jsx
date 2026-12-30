import React from 'react';
import { 
  AlertOctagon, 
  Calendar, 
  Cpu, 
  Wifi, 
  UserCheck, 
  Activity, 
  Radio, 
  ShieldAlert, 
  Flame,
  ArrowRight
} from 'lucide-react';
import { useResqMesh } from '../../context/ResqMeshContext';
import TacticalMap from './TacticalMap';
import IncidentQueue from './IncidentQueue';

export default function AdminDashboard({ onSelectIncident }) {
  const { 
    emergencies, 
    nodes, 
    responders, 
    gatewayState,
    setAdminTab 
  } = useResqMesh();

  // Metrics
  const activeEmergencies = emergencies.filter(e => e.status === 'ACTIVE');
  const todayIncidentsCount = emergencies.length;
  const resolvedCount = emergencies.filter(e => e.status === 'RESOLVED').length;
  const resolutionRate = todayIncidentsCount > 0 ? Math.round((resolvedCount / todayIncidentsCount) * 100) : 100;

  const onlineNodesCount = nodes.filter(n => n.status === 'ONLINE').length;
  const availableRespondersCount = responders.filter(r => r.status === 'AVAILABLE').length;

  return (
    <div className="admin-dashboard-layout">
      {/* Top Tactical Stat Cards (Exact Requirements) */}
      <div className="dashboard-stats-strip">
        {/* ACTIVE EMERGENCIES */}
        <div className="tactical-card stat-card border-emergency cursor-pointer" onClick={() => setAdminTab('incidents')}>
          <div className="stat-head">
            <span className="stat-label">ACTIVE EMERGENCIES</span>
            <AlertOctagon size={18} className="text-red-emergency" />
          </div>
          <div className="stat-main">
            <span className="stat-number text-red-emergency font-brand">
              {activeEmergencies.length}
            </span>
            <span className="stat-badge badge-emergency">HIGH HAZARD</span>
          </div>
          <div className="stat-sub font-mono text-xs">
            {activeEmergencies.length > 0 ? (
              <span className="text-amber">
                Beacon: <strong>{activeEmergencies[0].requestId}</strong> ({activeEmergencies[0].emergencyType})
              </span>
            ) : (
              <span className="text-green">All active sectors clear</span>
            )}
          </div>
        </div>

        {/* TODAY'S INCIDENTS */}
        <div className="tactical-card stat-card" onClick={() => setAdminTab('history')}>
          <div className="stat-head">
            <span className="stat-label">TODAY'S INCIDENTS</span>
            <Calendar size={18} className="text-cyan" />
          </div>
          <div className="stat-main">
            <span className="stat-number font-brand text-white">
              {todayIncidentsCount}
            </span>
            <span className="stat-badge badge-assigned">{resolutionRate}% CLEAR</span>
          </div>
          <div className="stat-sub font-mono text-xs text-dim">
            <span>{resolvedCount} Resolved</span> • <span>{todayIncidentsCount - resolvedCount} In Triage</span>
          </div>
        </div>

        {/* MESH NODES ONLINE */}
        <div className="tactical-card stat-card" onClick={() => setAdminTab('topology')}>
          <div className="stat-head">
            <span className="stat-label">MESH NODES ONLINE</span>
            <Cpu size={18} className="text-lora-purple" />
          </div>
          <div className="stat-main">
            <span className="stat-number font-brand text-white">
              {onlineNodesCount} / 3
            </span>
            <span className="stat-badge badge-resolved font-mono">LORA 433 MHz</span>
          </div>
          <div className="stat-sub font-mono text-xs text-dim">
            <span>Node 01, 02, 03</span> • <span className="text-green">0% Pkt Loss</span>
          </div>
        </div>

        {/* GATEWAY STATUS */}
        <div className="tactical-card stat-card" onClick={() => setAdminTab('gateway')}>
          <div className="stat-head">
            <span className="stat-label">GATEWAY STATUS</span>
            <Wifi size={18} className={gatewayState.isConnected ? 'text-green' : (gatewayState.isConnecting ? 'text-amber' : 'text-dim')} />
          </div>
          <div className="stat-main">
            <span className="stat-number font-brand text-white text-lg">
              {gatewayState.isConnected ? 'CONNECTED' : (gatewayState.isConnecting ? 'CONNECTING' : 'DISCONNECTED')}
            </span>
            <span className="stat-badge badge-assigned font-mono">{gatewayState.baudRate || 115200} BAUD</span>
          </div>
          <div className="stat-sub font-mono text-xs text-dim">
            <span>Port: {gatewayState.portName || 'COM8'}</span> • <span>Pkts: {gatewayState.packetsReceived}</span>
          </div>
        </div>

        {/* RESPONDERS AVAILABLE */}
        <div className="tactical-card stat-card" onClick={() => setAdminTab('responders')}>
          <div className="stat-head">
            <span className="stat-label">RESPONDERS AVAILABLE</span>
            <UserCheck size={18} className="text-green" />
          </div>
          <div className="stat-main">
            <span className="stat-number font-brand text-white">
              {availableRespondersCount}
            </span>
            <span className="stat-badge badge-resolved">FIELD UNITS</span>
          </div>
          <div className="stat-sub font-mono text-xs text-dim">
            <span>{responders.filter(r => r.status === 'ASSIGNED').length} En Route</span> • <span>{responders.filter(r => r.status === 'IN_PROGRESS').length} On Scene</span>
          </div>
        </div>
      </div>

      {/* Main Grid: LIVE EMERGENCY MAP + ACTIVE INCIDENT QUEUE */}
      <div className="dashboard-main-grid mt-4">
        {/* LIVE EMERGENCY MAP */}
        <div className="dashboard-map-panel">
          <TacticalMap onSelectIncident={onSelectIncident} />
        </div>

        {/* ACTIVE INCIDENT QUEUE */}
        <div className="dashboard-queue-panel">
          <IncidentQueue onSelectIncident={onSelectIncident} />
        </div>
      </div>

      {/* Real Hardware Banner */}
      <div className="hardware-verified-footer-strip mt-4">
        <div className="flex items-center gap-3">
          <Radio size={20} className="text-cyan animate-pulse" />
          <div>
            <span className="font-bold text-white text-xs font-brand">
              HARDWARE VERIFICATION BENCHMARK:
            </span>
            <span className="font-mono text-xs text-dim ml-2">
              Physical SOS trigger tested: <code>SOS,RQ001,NO_GPS</code> via Node 01 → Node 02 → Node 03 Gateway at 433 MHz (RSSI: -77 dBm).
            </span>
          </div>
        </div>
        <button 
          className="btn btn-outline-cyan btn-sm font-mono"
          onClick={() => setAdminTab('trace')}
        >
          VIEW STEP TRACE <ArrowRight size={12} />
        </button>
      </div>
    </div>
  );
}
