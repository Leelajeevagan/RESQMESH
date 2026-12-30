import React, { useState, useEffect } from 'react';
import { 
  AlertTriangle, 
  HeartPulse, 
  Car, 
  Flame, 
  CloudLightning, 
  HelpCircle, 
  Send, 
  MapPin, 
  Users, 
  FileText, 
  X, 
  CheckCircle2, 
  ShieldCheck,
  Radio
} from 'lucide-react';
import { useResqMesh } from '../../context/ResqMeshContext';

const EMERGENCY_TYPES = [
  { id: 'GENERAL', label: 'GENERAL SOS', icon: AlertTriangle, color: '#ff334b', desc: 'Urgent assistance needed' },
  { id: 'MEDICAL', label: 'MEDICAL', icon: HeartPulse, color: '#ec4899', desc: 'Injury, trauma or acute illness' },
  { id: 'ACCIDENT', label: 'ACCIDENT', icon: Car, color: '#f59e0b', desc: 'Traffic collision or structural fall' },
  { id: 'FIRE', label: 'FIRE', icon: Flame, color: '#ef4444', desc: 'Wildfire, structure or chemical hazard' },
  { id: 'NATURAL_DISASTER', label: 'NATURAL DISASTER', icon: CloudLightning, color: '#8b5cf6', desc: 'Flood, storm or landslide' },
  { id: 'OTHER', label: 'OTHER', icon: HelpCircle, color: '#06b6d4', desc: 'Other critical emergency situation' }
];

export default function UserSosModal({ isOpen, onClose }) {
  const { submitUserEmergency } = useResqMesh();

  const [selectedType, setSelectedType] = useState('GENERAL');
  const [peopleAffected, setPeopleAffected] = useState(1);
  const [description, setDescription] = useState('');
  
  // Geolocation state
  const [geoCoords, setGeoCoords] = useState(null);
  const [geoStatus, setGeoStatus] = useState('QUERYING'); // 'QUERYING' | 'ACQUIRED' | 'UNAVAILABLE'
  const [geoError, setGeoError] = useState(null);

  // Submission result state
  const [sentEmergency, setSentEmergency] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Request location when modal opens
  useEffect(() => {
    if (isOpen) {
      setSentEmergency(null);
      setIsSubmitting(false);
      setGeoStatus('QUERYING');
      setGeoError(null);

      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setGeoCoords({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude
            });
            setGeoStatus('ACQUIRED');
          },
          (err) => {
            console.warn('Geolocation denied or unavailable:', err.message);
            setGeoStatus('UNAVAILABLE');
            setGeoCoords(null);
            setGeoError(err.message);
          },
          { enableHighAccuracy: true, timeout: 7000 }
        );
      } else {
        setGeoStatus('UNAVAILABLE');
        setGeoCoords(null);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      const emergency = submitUserEmergency({
        emergencyType: selectedType,
        peopleAffected,
        description,
        locationCoords: geoCoords
      });
      setSentEmergency(emergency);
      setIsSubmitting(false);
    }, 400);
  };

  return (
    <div className="modal-overlay">
      <div className="user-sos-modal">
        {/* Header */}
        <div className="modal-top-bar">
          <div className="modal-heading">
            <span className="live-beacon red"></span>
            <span>EMERGENCY SOS REPORT</span>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        {!sentEmergency ? (
          <form onSubmit={handleSubmit} className="sos-form">
            {/* Step 1: Emergency Type Selection */}
            <div className="form-section">
              <label className="section-label">1. SELECT EMERGENCY TYPE</label>
              <div className="emergency-type-grid">
                {EMERGENCY_TYPES.map((t) => {
                  const Icon = t.icon;
                  const isSelected = selectedType === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className={`type-select-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedType(t.id)}
                      style={{ '--accent-color': t.color }}
                    >
                      <div className="type-icon-wrapper">
                        <Icon size={24} />
                      </div>
                      <div className="type-info">
                        <div className="type-title">{t.label}</div>
                        <div className="type-desc">{t.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Additional Info */}
            <div className="form-section">
              <label className="section-label">2. ADDITIONAL INFORMATION</label>

              {/* People Affected Counter */}
              <div className="input-group">
                <span className="input-icon-label">
                  <Users size={16} /> Number of People Affected:
                </span>
                <div className="people-counter">
                  <button 
                    type="button" 
                    className="counter-btn"
                    onClick={() => setPeopleAffected(Math.max(1, peopleAffected - 1))}
                  >
                    -
                  </button>
                  <span className="counter-val font-mono">{peopleAffected}</span>
                  <button 
                    type="button" 
                    className="counter-btn"
                    onClick={() => setPeopleAffected(peopleAffected + 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Description */}
              <div className="input-group">
                <span className="input-icon-label">
                  <FileText size={16} /> Situation Description:
                </span>
                <textarea
                  className="tactical-textarea"
                  rows={2}
                  placeholder="Describe injuries, immediate hazards, trapped persons, or landmarks..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {/* Location Status Display */}
              <div className="location-box">
                <div className="location-header">
                  <MapPin size={16} className={geoStatus === 'ACQUIRED' ? 'text-green' : 'text-amber'} />
                  <span>LOCATION STATUS:</span>
                </div>
                <div className="location-content">
                  {geoStatus === 'QUERYING' && (
                    <span className="location-querying font-mono">Querying GPS telemetry...</span>
                  )}
                  {geoStatus === 'ACQUIRED' && geoCoords && (
                    <div className="coords-acquired font-mono">
                      <span className="coord-tag">LAT: {geoCoords.latitude.toFixed(5)}Â°</span>
                      <span className="coord-tag">LON: {geoCoords.longitude.toFixed(5)}Â°</span>
                      <span className="accuracy-tag">(Mobile Device GPS Fix)</span>
                    </div>
                  )}
                  {geoStatus === 'UNAVAILABLE' && (
                    <div className="coords-unavailable font-mono">
                      <span className="badge-critical font-bold">LOCATION UNAVAILABLE</span>
                      <p className="no-coords-note">
                        Hardware LoRa mesh proximity multilateration will be utilized when relayed through nodes.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Action */}
            <button 
              type="submit" 
              className="btn btn-emergency send-sos-btn"
              disabled={isSubmitting}
            >
              <Send size={18} />
              <span>{isSubmitting ? 'TRANSMITTING SOS PACKET...' : 'SEND SOS NOW'}</span>
            </button>
          </form>
        ) : (
          /* SOS Confirmation Card */
          <div className="sos-sent-confirmation">
            <div className="confirmation-icon">
              <CheckCircle2 size={54} className="text-green" />
            </div>
            <h2 className="confirm-title">SOS SENT</h2>
            <p className="confirm-subtitle">
              Your emergency signal has been broadcast and logged into the RESQMESH command matrix.
            </p>

            <div className="confirmation-details-box">
              <div className="confirm-row">
                <span className="confirm-label">REQUEST ID:</span>
                <span className="confirm-value font-mono highlight">{sentEmergency.requestId}</span>
              </div>
              <div className="confirm-row">
                <span className="confirm-label">EMERGENCY TYPE:</span>
                <span className="confirm-value font-mono">{sentEmergency.emergencyTypeLabel}</span>
              </div>
              <div className="confirm-row">
                <span className="confirm-label">SOURCE:</span>
                <span className="badge badge-mobile font-mono">MOBILE</span>
              </div>
              <div className="confirm-row">
                <span className="confirm-label">STATUS:</span>
                <span className="badge badge-emergency font-mono">ACTIVE</span>
              </div>
              <div className="confirm-row">
                <span className="confirm-label">LOCATION:</span>
                <span className="confirm-value font-mono">
                  {sentEmergency.locationDisplay}
                </span>
              </div>
              <div className="confirm-row">
                <span className="confirm-label">ROUTING:</span>
                <span className="confirm-value font-mono text-cyan">Direct Web Mesh Gateway</span>
              </div>
            </div>

            <div className="instructions-banner">
              <ShieldCheck size={18} className="text-cyan" />
              <span>Stay calm. Keep your phone on. Responders have been notified.</span>
            </div>

            <button className="btn btn-primary close-confirm-btn" onClick={onClose}>
              VIEW ACTIVE DISPATCH TRACKER
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
