import React, { useState, useEffect } from 'react';
import { 
  AlertOctagon, 
  Wifi, 
  MapPin, 
  Clock, 
  Radio, 
  Home, 
  ListChecks, 
  User, 
  ChevronRight, 
  Activity,
  Shield,
  PhoneCall,
  CheckCircle2,
  Cpu
} from 'lucide-react';
import { useResqMesh } from '../../context/ResqMeshContext';
import UserSosModal from './UserSosModal';

export default function UserMobileDashboard() {
  const { emergencies, setSelectedEmergencyId } = useResqMesh();
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'requests' | 'profile'
  const [isSosModalOpen, setIsSosModalOpen] = useState(false);

  // User location status
  const [locationState, setLocationState] = useState({
    status: 'CHECKING', // 'ACQUIRED' | 'UNAVAILABLE'
    display: 'Checking device sensors...'
  });

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocationState({
            status: 'ACQUIRED',
            display: `${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° W`
          });
        },
        () => {
          setLocationState({
            status: 'UNAVAILABLE',
            display: 'LOCATION UNAVAILABLE'
          });
        },
        { timeout: 5000 }
      );
    } else {
      setLocationState({
        status: 'UNAVAILABLE',
        display: 'LOCATION UNAVAILABLE'
      });
    }
  }, []);

  // Filter requests that are relevant to this user or general active requests
  const recentRequests = emergencies.slice(0, 4);

  return (
    <div className="mobile-shell">
      {/* Mobile Header */}
      <div className="mobile-header">
        <div className="mobile-brand">
          <div className="mobile-brand-icon">
            <Radio size={20} />
          </div>
          <div>
            <h1 className="mobile-title">RESQMESH</h1>
            <p className="mobile-tagline">Emergency Rescue Network</p>
          </div>
        </div>
        <div className="mobile-mesh-badge">
          <span className="live-beacon green"></span>
          <span>433 MHz MESH</span>
        </div>
      </div>

      {/* Main Tab Content */}
      <div className="mobile-content-area">
        {activeTab === 'home' && (
          <div className="home-view">
            {/* Primary SOS Action Area */}
            <div className="primary-sos-wrapper">
              <button 
                className="big-sos-button"
                onClick={() => setIsSosModalOpen(true)}
                aria-label="Request Emergency Assistance"
              >
                <div className="sos-pulse-ring"></div>
                <div className="sos-pulse-ring delay-1"></div>
                <div className="sos-btn-inner">
                  <AlertOctagon size={64} className="sos-icon" />
                  <span className="sos-label-main">NEED HELP?</span>
                  <span className="sos-label-sub">Press to request emergency assistance</span>
                </div>
              </button>
            </div>

            {/* Status Information Cards */}
            <div className="mobile-status-cards">
              {/* Network Status */}
              <div className="mobile-card">
                <div className="card-row">
                  <div className="card-icon-title">
                    <Wifi size={18} className="text-cyan" />
                    <span className="card-title">Network Status</span>
                  </div>
                  <span className="badge badge-assigned font-mono">ONLINE</span>
                </div>
                <div className="card-body">
                  <div className="status-detail">
                    <span className="text-muted">Band:</span>
                    <span className="font-mono text-cyan">LoRa 433 MHz ISM</span>
                  </div>
                  <div className="status-detail">
                    <span className="text-muted">Gateway Relay:</span>
                    <span className="font-mono">Node 02 Hilltop (Standby)</span>
                  </div>
                </div>
              </div>

              {/* Location Status */}
              <div className="mobile-card">
                <div className="card-row">
                  <div className="card-icon-title">
                    <MapPin 
                      size={18} 
                      className={locationState.status === 'ACQUIRED' ? 'text-green' : 'text-amber'} 
                    />
                    <span className="card-title">Location Status</span>
                  </div>
                  <span className={`badge ${locationState.status === 'ACQUIRED' ? 'badge-resolved' : 'badge-emergency'} font-mono`}>
                    {locationState.status === 'ACQUIRED' ? 'GPS FIX' : 'NO SENSOR'}
                  </span>
                </div>
                <div className="card-body">
                  <div className="location-val font-mono">
                    {locationState.display}
                  </div>
                  {locationState.status === 'UNAVAILABLE' && (
                    <div className="text-dim text-xs mt-1">
                      Never invented. If beacon is triggered, LoRa RSSI estimation is used.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Recent Requests Section */}
            <div className="recent-requests-section">
              <div className="section-head">
                <h3 className="section-heading">Recent Requests</h3>
                <button className="text-link-btn" onClick={() => setActiveTab('requests')}>
                  View all
                </button>
              </div>

              <div className="requests-list">
                {recentRequests.length === 0 ? (
                  <div className="empty-requests-msg">
                    No active emergency signals in your sector.
                  </div>
                ) : (
                  recentRequests.map(req => (
                    <div 
                      key={req.id} 
                      className="request-item-card"
                      onClick={() => {
                        setSelectedEmergencyId(req.id);
                        setActiveTab('requests');
                      }}
                    >
                      <div className="request-left">
                        <span className={`status-dot ${req.status.toLowerCase()}`}></span>
                        <div>
                          <div className="request-type font-mono">{req.requestId} — {req.emergencyType}</div>
                          <div className="request-meta text-dim text-xs">
                            Source: {req.source} | {new Date(req.createdAt).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                      <div className="request-right">
                        <span className={`badge badge-${req.status.toLowerCase()} font-mono`}>
                          {req.status}
                        </span>
                        <ChevronRight size={16} className="text-dim" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Requests Tab */}
        {activeTab === 'requests' && (
          <div className="requests-view">
            <h2 className="view-title">Emergency Signal Queue</h2>
            <p className="view-subtitle text-muted">
              Live transmission status of distress beacons on the 433 MHz mesh.
            </p>

            <div className="requests-full-list">
              {emergencies.map(req => (
                <div key={req.id} className="detailed-request-card">
                  <div className="detail-top">
                    <div>
                      <span className="detail-req-id font-mono">{req.requestId}</span>
                      <span className={`badge badge-${req.source.toLowerCase()} ml-2 font-mono`}>
                        {req.source}
                      </span>
                    </div>
                    <span className={`badge badge-${req.status.toLowerCase()} font-mono`}>
                      {req.status}
                    </span>
                  </div>

                  <div className="detail-type-title">{req.emergencyTypeLabel || req.emergencyType}</div>
                  <p className="detail-desc text-muted">{req.description || 'No additional note provided.'}</p>

                  <div className="detail-meta-grid">
                    <div className="meta-box">
                      <span className="meta-lbl">LOCATION:</span>
                      <span className="meta-val font-mono">{req.locationDisplay}</span>
                    </div>
                    <div className="meta-box">
                      <span className="meta-lbl">ROUTE:</span>
                      <span className="meta-val font-mono">{req.networkPath}</span>
                    </div>
                    {req.rssi && req.rssi !== 'N/A' && (
                      <div className="meta-box">
                        <span className="meta-lbl">RSSI:</span>
                        <span className="meta-val font-mono text-cyan">{req.rssi}</span>
                      </div>
                    )}
                  </div>

                  {/* Progressive Status Timeline */}
                  <div className="mini-timeline">
                    <div className={`step-item ${req.status ? 'active' : ''}`}>
                      <span className="step-circle">1</span>
                      <span className="step-text">Triggered</span>
                    </div>
                    <div className={`step-connector ${['ACKNOWLEDGED', 'ASSIGNED', 'RESOLVED'].includes(req.status) ? 'filled' : ''}`}></div>
                    <div className={`step-item ${['ACKNOWLEDGED', 'ASSIGNED', 'RESOLVED'].includes(req.status) ? 'active' : ''}`}>
                      <span className="step-circle">2</span>
                      <span className="step-text">Acknowledged</span>
                    </div>
                    <div className={`step-connector ${['ASSIGNED', 'RESOLVED'].includes(req.status) ? 'filled' : ''}`}></div>
                    <div className={`step-item ${['ASSIGNED', 'RESOLVED'].includes(req.status) ? 'active' : ''}`}>
                      <span className="step-circle">3</span>
                      <span className="step-text">Dispatched</span>
                    </div>
                    <div className={`step-connector ${req.status === 'RESOLVED' ? 'filled' : ''}`}></div>
                    <div className={`step-item ${req.status === 'RESOLVED' ? 'active' : ''}`}>
                      <span className="step-circle">4</span>
                      <span className="step-text">Resolved</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="profile-view">
            <h2 className="view-title">User Safety Profile</h2>
            <p className="view-subtitle text-muted">
              Emergency identity and hardware mesh pairing configuration.
            </p>

            <div className="profile-card">
              <div className="profile-avatar">
                <User size={36} className="text-cyan" />
              </div>
              <div className="profile-names">
                <h3 className="profile-user-name">Registered Mobile Operator</h3>
                <span className="font-mono text-dim">DEVICE-ID: MOB-CLIENT-0914</span>
              </div>
            </div>

            <div className="settings-group">
              <div className="settings-group-title">HARDWARE SOS PAIRING</div>
              <div className="setting-row">
                <div>
                  <div className="setting-label">Paired ESP32 Beacon</div>
                  <div className="setting-sub text-dim">NODE 01 (Tactical SOS Button)</div>
                </div>
                <span className="badge badge-resolved font-mono">LINKED</span>
              </div>
              <div className="setting-row">
                <div>
                  <div className="setting-label">Operating LoRa Frequency</div>
                  <div className="setting-sub text-dim">Firmware: LoRa.begin(433E6)</div>
                </div>
                <span className="font-mono text-cyan">433 MHz</span>
              </div>
              <div className="setting-row">
                <div>
                  <div className="setting-label">Piezo Buzzer Downlink</div>
                  <div className="setting-sub text-dim">Acoustic responder locator on Node 01</div>
                </div>
                <span className="badge badge-assigned font-mono">ENABLED</span>
              </div>
            </div>

            <div className="emergency-contact-box">
              <div className="contact-head">
                <PhoneCall size={18} className="text-cyan" />
                <span>OFF-GRID PROTOCOL INSTRUCTIONS</span>
              </div>
              <p className="contact-desc text-muted">
                In cellular blackout conditions, keep your ESP32 Node 01 powered. Press the physical tactile switch for 2 seconds. The packet <code>SOS,RQ001,NO_GPS</code> will bounce across Node 02 into the Gateway Node 03 automatically.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottom-nav">
        <button 
          className={`nav-tab-btn ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => setActiveTab('home')}
        >
          <Home size={20} />
          <span>Home</span>
        </button>
        <button 
          className={`nav-tab-btn ${activeTab === 'requests' ? 'active' : ''}`}
          onClick={() => setActiveTab('requests')}
        >
          <ListChecks size={20} />
          <span>Requests</span>
          {emergencies.filter(e => e.status === 'ACTIVE').length > 0 && (
            <span className="nav-badge-dot"></span>
          )}
        </button>
        <button 
          className={`nav-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          <User size={20} />
          <span>Profile</span>
        </button>
      </nav>

      {/* SOS Modal */}
      <UserSosModal 
        isOpen={isSosModalOpen} 
        onClose={() => setIsSosModalOpen(false)} 
      />
    </div>
  );
}
