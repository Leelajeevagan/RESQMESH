import React, { useState } from 'react';
import { 
  AlertOctagon, 
  Radio, 
  MapPin, 
  Clock, 
  ArrowRight, 
  ShieldAlert, 
  CheckCircle, 
  UserCheck, 
  Eye, 
  SlidersHorizontal 
} from 'lucide-react';
import { useResqMesh } from '../../context/ResqMeshContext';

export default function IncidentQueue({ onSelectIncident }) {
  const { emergencies, acknowledgeEmergency, setSelectedEmergencyId, setAdminTab } = useResqMesh();
  const [filterType, setFilterType] = useState('ALL');

  // Filter tabs
  const types = ['ALL', 'GENERAL', 'MEDICAL', 'ACCIDENT', 'FIRE', 'NATURAL_DISASTER'];

  const filteredEmergencies = emergencies.filter(e => {
    if (filterType === 'ALL') return true;
    return e.emergencyType === filterType;
  });

  return (
    <div className="incident-queue-panel">
      <div className="queue-header">
        <div className="queue-title-area">
          <div className="flex items-center gap-2">
            <span className="live-beacon red"></span>
            <h3 className="font-brand font-bold uppercase tracking-wider text-sm">
              ACTIVE INCIDENT QUEUE
            </h3>
          </div>
          <span className="queue-count-badge font-mono">
            {filteredEmergencies.length} INCIDENTS
          </span>
        </div>

        {/* Filter Pills */}
        <div className="queue-filter-pills">
          {types.map(t => (
            <button
              key={t}
              className={`filter-pill-btn ${filterType === t ? 'active' : ''}`}
              onClick={() => setFilterType(t)}
            >
              {t.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Cards List */}
      <div className="incident-cards-scroll">
        {filteredEmergencies.length === 0 ? (
          <div className="empty-queue-box">
            <CheckCircle size={32} className="text-green mb-2" />
            <p className="text-sm font-semibold text-muted">No matching emergencies in queue.</p>
          </div>
        ) : (
          filteredEmergencies.map(inc => {
            const isHardware = inc.source === 'HARDWARE';
            return (
              <div 
                key={inc.id} 
                className={`incident-tactical-card ${inc.status.toLowerCase()} ${inc.requestId === 'RQ001' ? 'real-hardware-highlight' : ''}`}
                onClick={() => {
                  setSelectedEmergencyId(inc.id);
                  if (onSelectIncident) onSelectIncident(inc.id);
                }}
              >
                {/* Header row */}
                <div className="inc-card-head">
                  <div className="inc-id-row">
                    <span className="inc-req-id font-mono">
                      {inc.requestId}{inc.sequence ? ` #${inc.sequence}` : ''}
                    </span>
                    <span className={`badge ${isHardware ? 'badge-hardware' : 'badge-mobile'}`}>
                      {inc.source}
                    </span>
                    {inc.isDemo && (
                      <span className="badge badge-demo">SIM</span>
                    )}
                  </div>
                  <span className={`badge badge-${inc.status.toLowerCase()}`}>
                    {inc.status}
                  </span>
                </div>

                {/* Emergency Type & Origin */}
                <div className="inc-main-info">
                  <div className="inc-type-label font-brand">
                    {inc.emergencyTypeLabel || inc.emergencyType}
                  </div>
                  <div className="inc-origin-label text-dim text-xs">
                    Origin: <strong className="text-main">{inc.originNodeId || inc.userName || 'Node 01'}</strong>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="inc-specs-grid">
                  <div className="spec-item">
                    <span className="spec-name">LOCATION:</span>
                    <span className={`spec-value font-mono ${inc.locationDisplay === 'LOCATION UNAVAILABLE' ? 'text-amber' : 'text-cyan'}`}>
                      {inc.locationDisplay} {inc.locationSource && inc.locationSource !== 'UNKNOWN' ? `(${inc.locationSource})` : ''}
                    </span>
                  </div>

                  <div className="spec-item">
                    <span className="spec-name">RSSI:</span>
                    <span className="spec-value font-mono text-cyan">
                      {inc.rssi ? `${inc.rssi} dBm` : 'N/A'}
                    </span>
                  </div>

                  <div className="spec-item full-row">
                    <span className="spec-name">ROUTE:</span>
                    <span className="spec-value font-mono text-xs text-muted">
                      {inc.networkPath}
                    </span>
                  </div>
                </div>

                {/* Footer with time & actions */}
                <div className="inc-card-footer">
                  <div className="inc-time text-dim text-xs font-mono">
                    <Clock size={12} className="inline mr-1" />
                    {inc.timeDisplay || (inc.createdAt ? new Date(inc.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }) : new Date().toLocaleTimeString())}
                  </div>

                  <div className="inc-action-buttons" onClick={e => e.stopPropagation()}>
                    {inc.status === 'ACTIVE' && (
                      <button 
                        className="btn btn-outline-cyan btn-sm font-mono"
                        onClick={() => acknowledgeEmergency(inc.id)}
                      >
                        ACKNOWLEDGE
                      </button>
                    )}
                    <button 
                      className="btn btn-secondary btn-sm font-mono"
                      onClick={() => {
                        setSelectedEmergencyId(inc.id);
                        if (onSelectIncident) onSelectIncident(inc.id);
                      }}
                    >
                      <Eye size={12} /> DETAILS
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
