import React, { useState } from 'react';
import { 
  Users, 
  UserCheck, 
  Radio, 
  MapPin, 
  ShieldAlert, 
  Activity, 
  Clock, 
  CheckCircle2, 
  PhoneCall,
  SlidersHorizontal
} from 'lucide-react';
import { useResqMesh } from '../../context/ResqMeshContext';

export default function RespondersView() {
  const { responders, setResponders, emergencies, assignResponder } = useResqMesh();
  const [selectedResponder, setSelectedResponder] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');

  const updateResponderStatus = (responderId, newStatus) => {
    setResponders(prev => prev.map(r => {
      if (r.id === responderId) {
        return {
          ...r,
          status: newStatus,
          currentAssignment: newStatus === 'AVAILABLE' ? null : r.currentAssignment
        };
      }
      return r;
    }));
  };

  const filteredResponders = responders.filter(r => {
    if (statusFilter === 'ALL') return true;
    return r.status === statusFilter;
  });

  const availableCount = responders.filter(r => r.status === 'AVAILABLE').length;
  const assignedCount = responders.filter(r => r.status === 'ASSIGNED').length;
  const inProgressCount = responders.filter(r => r.status === 'IN_PROGRESS').length;
  const offlineCount = responders.filter(r => r.status === 'OFFLINE').length;

  return (
    <div className="responders-view">
      {/* Top Metric Strip */}
      <div className="responder-stats-grid">
        <div className="tactical-card">
          <span className="font-mono text-xs text-dim">AVAILABLE UNITS</span>
          <div className="font-brand text-2xl font-bold text-green mt-1">{availableCount}</div>
          <span className="text-xs text-dim">Ready for dispatch</span>
        </div>
        <div className="tactical-card">
          <span className="font-mono text-xs text-dim">ASSIGNED / EN ROUTE</span>
          <div className="font-brand text-2xl font-bold text-cyan mt-1">{assignedCount}</div>
          <span className="text-xs text-dim">Responding to active SOS</span>
        </div>
        <div className="tactical-card">
          <span className="font-mono text-xs text-dim">IN PROGRESS</span>
          <div className="font-brand text-2xl font-bold text-amber mt-1">{inProgressCount}</div>
          <span className="text-xs text-dim">On scene operating</span>
        </div>
        <div className="tactical-card">
          <span className="font-mono text-xs text-dim">OFFLINE / STANDBY</span>
          <div className="font-brand text-2xl font-bold text-dim mt-1">{offlineCount}</div>
          <span className="text-xs text-dim">Off-shift or maintenance</span>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="responders-layout-grid mt-4">
        {/* Responder List Table */}
        <div className="tactical-card responders-table-card">
          <div className="tactical-header">
            <span className="tactical-title">
              <Users size={16} className="text-cyan" />
              TACTICAL FIELD UNITS MATRIX
            </span>

            {/* Filter buttons */}
            <div className="flex items-center gap-1">
              {['ALL', 'AVAILABLE', 'ASSIGNED', 'IN_PROGRESS', 'OFFLINE'].map(status => (
                <button
                  key={status}
                  className={`filter-pill-btn ${statusFilter === status ? 'active' : ''}`}
                  onClick={() => setStatusFilter(status)}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="table-responsive">
            <table className="tactical-table font-mono text-xs">
              <thead>
                <tr>
                  <th>CALLSIGN / UNIT</th>
                  <th>LEAD RESPONDER</th>
                  <th>SPECIALTY</th>
                  <th>STATUS</th>
                  <th>ASSIGNMENT</th>
                  <th>RADIO CHANNEL</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredResponders.map(r => (
                  <tr 
                    key={r.id} 
                    className={`table-row-hover ${selectedResponder?.id === r.id ? 'row-selected' : ''}`}
                    onClick={() => setSelectedResponder(r)}
                  >
                    <td className="font-bold text-white flex items-center gap-2">
                      <UserCheck size={14} className="text-cyan" />
                      <span>{r.callsign}</span>
                    </td>
                    <td>{r.name}</td>
                    <td className="text-muted">{r.unitType}</td>
                    <td>
                      <span className={`badge badge-${r.status.toLowerCase()}`}>
                        {r.status}
                      </span>
                    </td>
                    <td>
                      {r.currentAssignment ? (
                        <span className="text-cyan font-bold">{r.currentAssignment}</span>
                      ) : (
                        <span className="text-dim">None (Standby)</span>
                      )}
                    </td>
                    <td className="text-lora-purple">{r.channel}</td>
                    <td>
                      <select 
                        className="tactical-select-sm"
                        value={r.status}
                        onChange={(e) => updateResponderStatus(r.id, e.target.value)}
                        onClick={e => e.stopPropagation()}
                      >
                        <option value="AVAILABLE">AVAILABLE</option>
                        <option value="ASSIGNED">ASSIGNED</option>
                        <option value="IN_PROGRESS">IN_PROGRESS</option>
                        <option value="OFFLINE">OFFLINE</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Responder Details Drawer */}
        <div className="tactical-card responder-details-panel">
          <div className="tactical-header">
            <span className="tactical-title">
              <Activity size={16} className="text-cyan" />
              UNIT DOSSIER
            </span>
          </div>

          {selectedResponder ? (
            <div className="responder-dossier-body font-mono text-xs">
              <div className="dossier-hero">
                <div className="dossier-callsign font-brand text-lg font-bold text-white">
                  {selectedResponder.callsign}
                </div>
                <span className={`badge badge-${selectedResponder.status.toLowerCase()} mt-1`}>
                  {selectedResponder.status}
                </span>
              </div>

              <div className="dossier-field mt-3">
                <span className="dossier-k">Lead Officer:</span>
                <span className="dossier-v text-white font-sans">{selectedResponder.name}</span>
              </div>
              <div className="dossier-field">
                <span className="dossier-k">Unit Type:</span>
                <span className="dossier-v text-cyan">{selectedResponder.unitType}</span>
              </div>
              <div className="dossier-field">
                <span className="dossier-k">Tactical Mesh Ch:</span>
                <span className="dossier-v text-lora-purple">{selectedResponder.channel}</span>
              </div>
              <div className="dossier-field">
                <span className="dossier-k">Assigned Vehicle:</span>
                <span className="dossier-v text-white">{selectedResponder.vehicleId}</span>
              </div>
              <div className="dossier-field">
                <span className="dossier-k">Estimated ETA:</span>
                <span className="dossier-v text-green">{selectedResponder.eta}</span>
              </div>
              <div className="dossier-field">
                <span className="dossier-k">Active Incident:</span>
                <span className="dossier-v text-amber font-bold">
                  {selectedResponder.currentAssignment || 'None (Stationary Standby)'}
                </span>
              </div>

              {/* Status Update Buttons */}
              <div className="status-changer-buttons mt-4">
                <span className="text-dim text-xs block mb-2">UPDATE MISSION STATUS:</span>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => updateResponderStatus(selectedResponder.id, 'AVAILABLE')}
                  >
                    AVAILABLE
                  </button>
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => updateResponderStatus(selectedResponder.id, 'ASSIGNED')}
                  >
                    ASSIGNED
                  </button>
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => updateResponderStatus(selectedResponder.id, 'IN_PROGRESS')}
                  >
                    IN_PROGRESS
                  </button>
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => updateResponderStatus(selectedResponder.id, 'OFFLINE')}
                  >
                    OFFLINE
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="empty-selection-prompt font-mono text-xs text-dim text-center py-8">
              Click any responder unit in the table to view real-time tactical status, vehicle identifier, and telemetry.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
