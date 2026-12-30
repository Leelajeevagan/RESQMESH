import React, { useState } from 'react';
import { 
  ShieldCheck, 
  MapPin, 
  Navigation, 
  Radio, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Send, 
  PhoneCall,
  UserCheck
} from 'lucide-react';
import { useResqMesh } from '../../context/ResqMeshContext';

export default function ResponderDashboard() {
  const { 
    authUser,
    emergencies, 
    responders, 
    setResponders, 
    resolveEmergency, 
    setSelectedEmergencyId 
  } = useResqMesh();

  // Active responder profile (defaults to logged-in unit or Unit Echo-4)
  const [activeUnitId, setActiveUnitId] = useState(authUser?.unitId || 'resp-01');
  const unit = responders.find(r => r.id === activeUnitId) || responders[0];

  // Find assigned emergency
  const assignedEmergency = emergencies.find(e => 
    e.assignedResponderId === unit.id || e.requestId === unit.currentAssignment
  );

  const setUnitStatus = (newStatus) => {
    setResponders(prev => prev.map(r => {
      if (r.id === unit.id) {
        return { ...r, status: newStatus };
      }
      return r;
    }));
  };

  return (
    <div className="responder-portal-shell">
      {/* Top Banner */}
      <div className="tactical-card mb-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <UserCheck size={26} className="text-cyan" />
            <div>
              <h2 className="font-brand text-lg font-bold text-white tracking-wide">
                TACTICAL FIELD RESPONDER TERMINAL
              </h2>
              <p className="text-xs text-muted">
                Mobile / In-Vehicle Tactical Dispatch Interface for active emergency responders.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-dim">ACTIVE UNIT:</span>
            <select 
              className="tactical-select-sm font-mono text-xs"
              value={activeUnitId}
              onChange={(e) => setActiveUnitId(e.target.value)}
            >
              {responders.map(r => (
                <option key={r.id} value={r.id}>
                  {r.callsign} ({r.name})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Responder Grid */}
      <div className="responder-grid-layout">
        {/* Unit Status Card */}
        <div className="tactical-card">
          <div className="tactical-header">
            <span className="tactical-title">
              <Radio size={16} className="text-cyan" />
              UNIT STATUS &amp; COMMS
            </span>
            <span className={`badge badge-${unit.status.toLowerCase()}`}>
              {unit.status}
            </span>
          </div>

          <div className="font-mono text-xs space-y-3">
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-dim">CALLSIGN:</span>
              <span className="font-bold text-white">{unit.callsign}</span>
            </div>
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-dim">OFFICER:</span>
              <span className="text-white">{unit.name}</span>
            </div>
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-dim">SPECIALTY:</span>
              <span className="text-cyan">{unit.unitType}</span>
            </div>
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-dim">RADIO CHANNEL:</span>
              <span className="text-lora-purple font-bold">{unit.channel}</span>
            </div>
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-dim">VEHICLE ID:</span>
              <span className="text-white">{unit.vehicleId}</span>
            </div>
          </div>

          <div className="status-toggle-buttons mt-4">
            <span className="text-dim text-xs font-mono block mb-2">QUICK STATUS TRANSMIT:</span>
            <div className="grid grid-cols-3 gap-2 font-mono text-xs">
              <button 
                className={`btn btn-sm ${unit.status === 'AVAILABLE' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setUnitStatus('AVAILABLE')}
              >
                AVAILABLE
              </button>
              <button 
                className={`btn btn-sm ${unit.status === 'ASSIGNED' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setUnitStatus('ASSIGNED')}
              >
                EN ROUTE
              </button>
              <button 
                className={`btn btn-sm ${unit.status === 'IN_PROGRESS' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setUnitStatus('IN_PROGRESS')}
              >
                ON SCENE
              </button>
            </div>
          </div>
        </div>

        {/* Assigned Incident Card */}
        <div className="tactical-card">
          <div className="tactical-header">
            <span className="tactical-title">
              <AlertTriangle size={16} className="text-red-emergency" />
              ASSIGNED EMERGENCY DISPATCH
            </span>
          </div>

          {assignedEmergency ? (
            <div className="assigned-incident-details font-mono text-xs">
              <div className="flex items-center justify-between bg-surface p-3 rounded border border-border">
                <div>
                  <span className="text-dim text-xs">REQUEST ID</span>
                  <div className="font-brand text-lg font-bold text-white">
                    {assignedEmergency.requestId}
                  </div>
                </div>
                <span className={`badge badge-${assignedEmergency.status.toLowerCase()}`}>
                  {assignedEmergency.status}
                </span>
              </div>

              <div className="mt-3 space-y-2">
                <div className="flex justify-between">
                  <span className="text-dim">TYPE:</span>
                  <span className="text-white font-bold">{assignedEmergency.emergencyTypeLabel || assignedEmergency.emergencyType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-dim">SOURCE:</span>
                  <span className="badge badge-hardware">{assignedEmergency.source}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-dim">LOCATION:</span>
                  <span className={assignedEmergency.locationDisplay === 'LOCATION UNAVAILABLE' ? 'text-amber' : 'text-cyan'}>
                    {assignedEmergency.locationDisplay}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-dim">DESCRIPTION:</span>
                  <span className="text-white font-sans text-xs">{assignedEmergency.description}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-dim">MESH ROUTE:</span>
                  <span className="text-muted">{assignedEmergency.networkPath}</span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-4 flex gap-2">
                <button 
                  className="btn btn-emergency font-mono text-xs flex-1 py-2"
                  onClick={() => resolveEmergency(assignedEmergency.id)}
                >
                  <CheckCircle2 size={14} /> MARK INCIDENT RESOLVED
                </button>
              </div>
            </div>
          ) : (
            <div className="empty-assigned-notice text-center py-10 font-mono text-xs text-dim">
              <CheckCircle2 size={36} className="text-green mx-auto mb-2 opacity-60" />
              <span>Unit is currently in STANDBY mode. No active dispatches assigned.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
