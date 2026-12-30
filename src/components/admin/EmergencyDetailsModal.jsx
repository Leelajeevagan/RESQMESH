import React, { useState } from 'react';
import { 
  X, 
  AlertTriangle, 
  Clock, 
  MapPin, 
  Radio, 
  UserCheck, 
  CheckCircle2, 
  Share2, 
  Layers, 
  ShieldAlert,
  ArrowRight,
  Info
} from 'lucide-react';
import { useResqMesh } from '../../context/ResqMeshContext';

export default function EmergencyDetailsModal() {
  const { 
    selectedEmergency, 
    setSelectedEmergencyId, 
    acknowledgeEmergency, 
    assignResponder, 
    resolveEmergency,
    responders,
    setAdminTab
  } = useResqMesh();

  const [selectedResponderId, setSelectedResponderId] = useState('');

  if (!selectedEmergency) return null;

  const handleAssign = () => {
    if (selectedResponderId) {
      assignResponder(selectedEmergency.id, selectedResponderId);
    }
  };

  const isHardware = selectedEmergency.source === 'HARDWARE';
  const availableResponders = responders.filter(r => r.status === 'AVAILABLE' || r.id === selectedEmergency.assignedResponderId);

  return (
    <div className="modal-overlay" onClick={() => setSelectedEmergencyId(null)}>
      <div className="emergency-details-modal" onClick={e => e.stopPropagation()}>
        {/* Modal Top Header */}
        <div className="modal-top-bar">
          <div className="flex items-center gap-3">
            <span className={`live-beacon ${selectedEmergency.status === 'ACTIVE' ? 'red' : 'amber'}`}></span>
            <div>
              <span className="font-mono text-xs text-dim">INCIDENT RECORD</span>
              <h2 className="font-brand text-lg font-bold text-white flex items-center gap-2">
                <span>{selectedEmergency.requestId}</span>
                <span className="text-dim">—</span>
                <span>{selectedEmergency.emergencyTypeLabel || selectedEmergency.emergencyType}</span>
              </h2>
            </div>
          </div>
          <button 
            className="modal-close-btn" 
            onClick={() => setSelectedEmergencyId(null)}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body-content">
          {/* Hardware Highlight Banner if RQ001 */}
          {selectedEmergency.requestId === 'RQ001' && (
            <div className="hardware-verified-alert-banner">
              <Radio size={18} className="text-lora-purple" />
              <div>
                <strong>VERIFIED HARDWARE TEST EVENT:</strong> Triggered via physical ESP32 tactile push button on Node 01. Forwarded across Node 02 into Gateway Node 03 over 433 MHz LoRa.
              </div>
            </div>
          )}

          {/* Primary Status Banner */}
          <div className="status-action-row">
            <div className="status-summary-box">
              <span className="text-dim text-xs font-mono">CURRENT STATUS</span>
              <div className="flex items-center gap-2 mt-1">
                <span className={`badge badge-${selectedEmergency.status.toLowerCase()} text-sm font-mono`}>
                  {selectedEmergency.status}
                </span>
                <span className={`badge ${isHardware ? 'badge-hardware' : 'badge-mobile'} text-sm font-mono`}>
                  SOURCE: {selectedEmergency.source}
                </span>
              </div>
            </div>

            {/* Tactical Actions: ACKNOWLEDGE / ASSIGN RESPONDER / RESOLVE */}
            <div className="action-buttons-group">
              {selectedEmergency.status === 'ACTIVE' && (
                <button 
                  className="btn btn-outline-cyan font-mono"
                  onClick={() => acknowledgeEmergency(selectedEmergency.id)}
                >
                  <CheckCircle2 size={16} /> ACKNOWLEDGE
                </button>
              )}

              {selectedEmergency.status !== 'RESOLVED' && (
                <button 
                  className="btn btn-emergency font-mono"
                  onClick={() => resolveEmergency(selectedEmergency.id)}
                >
                  <CheckCircle2 size={16} /> RESOLVE
                </button>
              )}

              {selectedEmergency.source === 'HARDWARE' && (
                <button 
                  className="btn btn-secondary font-mono"
                  onClick={() => {
                    setSelectedEmergencyId(null);
                    setAdminTab('trace');
                  }}
                >
                  <Share2 size={14} /> VIEW EVENT TRACE
                </button>
              )}
            </div>
          </div>

          {/* Incident Details Grid */}
          <div className="details-grid-container">
            {/* Left Column: Data fields */}
            <div className="details-data-panel">
              <h4 className="panel-subhead">TELEMETRY &amp; PACKET DATA</h4>

              <div className="field-row">
                <span className="field-label">Request ID:</span>
                <span className="field-value font-mono highlight">{selectedEmergency.requestId}</span>
              </div>

              <div className="field-row">
                <span className="field-label">Emergency Type:</span>
                <span className="field-value font-mono">{selectedEmergency.emergencyTypeLabel || selectedEmergency.emergencyType}</span>
              </div>

              <div className="field-row">
                <span className="field-label">Source:</span>
                <span className="field-value font-mono">{selectedEmergency.source}</span>
              </div>

              <div className="field-row">
                <span className="field-label">Origin:</span>
                <span className="field-value font-mono">{selectedEmergency.originNodeId || selectedEmergency.userName || 'NODE 01'}</span>
              </div>

              <div className="field-row">
                <span className="field-label">Created Time:</span>
                <span className="field-value font-mono">
                  {selectedEmergency.timeDisplay ? `${selectedEmergency.timeDisplay} (${new Date(selectedEmergency.createdAt || selectedEmergency.timestamp).toLocaleDateString()})` : new Date(selectedEmergency.createdAt || selectedEmergency.timestamp).toLocaleString()}
                </span>
              </div>

              {selectedEmergency.acknowledgedAt && (
                <div className="field-row">
                  <span className="field-label">Acknowledged At:</span>
                  <span className="field-value font-mono text-amber">{new Date(selectedEmergency.acknowledgedAt).toLocaleTimeString()}</span>
                </div>
              )}

              {selectedEmergency.resolvedAt && (
                <div className="field-row">
                  <span className="field-label">Resolved At:</span>
                  <span className="field-value font-mono text-green">{new Date(selectedEmergency.resolvedAt).toLocaleTimeString()}</span>
                </div>
              )}

              <div className="field-row">
                <span className="field-label">Location:</span>
                <span className={`field-value font-mono ${selectedEmergency.locationDisplay === 'LOCATION UNAVAILABLE' ? 'text-amber' : 'text-cyan'}`}>
                  {selectedEmergency.locationDisplay}
                </span>
              </div>

              {selectedEmergency.locationSource && (
                <div className="field-row">
                  <span className="field-label">Location Source:</span>
                  <span className={`field-value font-mono font-bold ${selectedEmergency.locationSource === 'BROWSER' ? 'text-green' : 'text-amber'}`}>
                    {selectedEmergency.locationSource}
                  </span>
                </div>
              )}

              {/* Only display RSSI/SNR when actual data is available */}
              {selectedEmergency.rssi && selectedEmergency.rssi !== 'N/A' && (
                <div className="field-row">
                  <span className="field-label">RSSI:</span>
                  <span className="field-value font-mono text-cyan">{selectedEmergency.rssi}</span>
                </div>
              )}

              {selectedEmergency.snr && selectedEmergency.snr !== 'N/A' && (
                <div className="field-row">
                  <span className="field-label">SNR:</span>
                  <span className="field-value font-mono text-cyan">{selectedEmergency.snr}</span>
                </div>
              )}

              <div className="field-row">
                <span className="field-label">Network Path:</span>
                <span className="field-value font-mono text-cyan">{selectedEmergency.networkPath}</span>
              </div>

              {selectedEmergency.frequency && (
                <div className="field-row">
                  <span className="field-label">LoRa Frequency:</span>
                  <span className="field-value font-mono">{selectedEmergency.frequency}</span>
                </div>
              )}

              {selectedEmergency.rawPacket && selectedEmergency.rawPacket !== 'N/A' && (
                <div className="field-row">
                  <span className="field-label">Raw Ingest Packet:</span>
                  <code className="raw-packet-tag font-mono">{selectedEmergency.rawPacket}</code>
                </div>
              )}
            </div>

            {/* Right Column: Responder Assignment & Description */}
            <div className="details-assignment-panel">
              <h4 className="panel-subhead">RESPONDER DISPATCH &amp; TRIAGE</h4>

              {/* Description */}
              <div className="desc-box">
                <span className="text-dim text-xs font-mono">INCIDENT DESCRIPTION</span>
                <p className="mt-1 text-sm text-main">
                  {selectedEmergency.description || 'No descriptive payload sent with raw beacon.'}
                </p>
                {selectedEmergency.peopleAffected != null && (
                  <div className="mt-2 text-xs font-mono text-cyan">
                    Persons Affected: {selectedEmergency.peopleAffected}
                  </div>
                )}
              </div>

              {/* Assigned responder status */}
              <div className="assignment-status-box mt-3">
                <span className="text-dim text-xs font-mono">ASSIGNED RESPONDER</span>
                {selectedEmergency.assignedResponderId ? (
                  <div className="assigned-responder-card mt-2">
                    <UserCheck size={20} className="text-green" />
                    <div>
                      <div className="font-bold text-sm text-white">
                        {responders.find(r => r.id === selectedEmergency.assignedResponderId)?.callsign || 'Assigned Unit'}
                      </div>
                      <div className="text-xs text-dim">
                        Channel: Tac-Mesh 433-Ch1 • Status: En Route
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="unassigned-notice mt-1 text-xs text-amber">
                    No field unit assigned yet. Select an available unit below:
                  </div>
                )}
              </div>

              {/* Assignment Selector */}
              {selectedEmergency.status !== 'RESOLVED' && (
                <div className="assign-controls mt-3">
                  <select 
                    className="tactical-select font-mono text-xs"
                    value={selectedResponderId}
                    onChange={(e) => setSelectedResponderId(e.target.value)}
                  >
                    <option value="">-- SELECT FIELD RESPONDER UNIT --</option>
                    {availableResponders.map(r => (
                      <option key={r.id} value={r.id}>
                        {r.callsign} ({r.unitType}) — [{r.status}]
                      </option>
                    ))}
                  </select>
                  <button 
                    className="btn btn-primary btn-sm font-mono mt-2 w-full"
                    onClick={handleAssign}
                    disabled={!selectedResponderId}
                  >
                    <UserCheck size={14} /> CONFIRM ASSIGNMENT
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
