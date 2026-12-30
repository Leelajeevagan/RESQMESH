import React, { useState } from 'react';
import {
  Radio,
  ShieldCheck,
  UserCheck,
  AlertOctagon,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Wifi,
  Sun,
  Moon,
  Cpu,
  AlertCircle,
  Sparkles,
  User,
  Navigation,
  Activity
} from 'lucide-react';
import { useResqMesh } from '../../context/ResqMeshContext';

const ROLE_CONFIG = {
  ADMIN: {
    id: 'ADMIN',
    label: 'Admin',
    shortDesc: 'Command Center',
    badge: 'COMMAND ACCESS',
    title: 'Admin Command Login',
    subtitle: 'Full access to live emergencies, mesh topology, gateway bridge, and dispatch.',
    accentVar: 'admin',
    icon: ShieldCheck,
    demoHint: 'admin@resqmesh.gov / admin123',
    highlights: [
      'Real-time ESP32 Node 03 USB Serial gateway monitoring',
      'Live tactical map, incident queue & responder assignment',
      'Multi-hop LoRa 433 MHz trace & node diagnostics'
    ]
  },
  RESPONDER: {
    id: 'RESPONDER',
    label: 'Responder',
    shortDesc: 'Field Dispatch',
    badge: 'UNIT DISPATCH',
    title: 'Field Responder Login',
    subtitle: 'Sign in with your assigned rescue unit to view and resolve dispatched alerts.',
    accentVar: 'responder',
    icon: UserCheck,
    demoHint: 'Any unit / resp123',
    highlights: [
      'Instant access to assigned emergency coordinates & status',
      'One-tap duty status toggle (Available / En Route / On Scene)',
      'Direct field resolution updates synced to command center'
    ]
  },
  USER: {
    id: 'USER',
    label: 'User',
    shortDesc: 'Citizen SOS',
    badge: 'EMERGENCY CLIENT',
    title: 'Citizen SOS Portal',
    subtitle: 'Send rapid SOS alerts via mobile gateway or paired ESP32 LoRa Node 01.',
    accentVar: 'user',
    icon: AlertOctagon,
    demoHint: 'Elena Rostova / user123 (or any name + 4+ char PIN)',
    highlights: [
      'One-press emergency SOS broadcast with optional GPS fix',
      'Track acknowledgement and assigned rescue unit updates',
      'Works alongside physical Node 01 LoRa button & buzzer'
    ]
  }
};

const ROLE_ORDER = ['ADMIN', 'RESPONDER', 'USER'];

export default function LoginPage() {
  const {
    login,
    responders,
    gatewayState,
    themeMode,
    toggleThemeMode
  } = useResqMesh();

  const [selectedRole, setSelectedRole] = useState('ADMIN');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Admin fields
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  // Responder fields
  const [selectedUnitId, setSelectedUnitId] = useState(responders[0]?.id || 'resp-01');
  const [responderPassword, setResponderPassword] = useState('');

  // User fields
  const [userName, setUserName] = useState('');
  const [userNode, setUserNode] = useState('MOBILE_CLIENT');
  const [userPassword, setUserPassword] = useState('');

  const activeConfig = ROLE_CONFIG[selectedRole];
  const ActiveRoleIcon = activeConfig.icon;
  const selectedUnit = responders.find(r => r.id === selectedUnitId) || responders[0];

  const handleRoleSwitch = (role) => {
    setSelectedRole(role);
    setError('');
    setShowPassword(false);
  };

  const handleFillDemo = () => {
    setError('');
    if (selectedRole === 'ADMIN') {
      setAdminId('admin@resqmesh.gov');
      setAdminPassword('admin123');
    } else if (selectedRole === 'RESPONDER') {
      if (!selectedUnitId && responders[0]) setSelectedUnitId(responders[0].id);
      setResponderPassword('resp123');
    } else {
      setUserName('Elena Rostova');
      setUserNode('MOBILE_CLIENT');
      setUserPassword('user123');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (selectedRole === 'ADMIN') {
      const idTrimmed = adminId.trim().toLowerCase();
      if (!idTrimmed || !adminPassword) {
        setError('Please enter both your Admin ID / email and passcode.');
        return;
      }
      const validIds = ['admin@resqmesh.gov', 'admin-01', 'admin'];
      if (!validIds.includes(idTrimmed) || adminPassword !== 'admin123') {
        setError('Invalid admin credentials. Use admin@resqmesh.gov / admin123 or click "Fill Demo".');
        return;
      }

      setIsSubmitting(true);
      setTimeout(() => {
        login({
          role: 'ADMIN',
          displayName: 'Command Admin',
          identifier: adminId.trim(),
          remember: rememberMe
        });
      }, 220);
      return;
    }

    if (selectedRole === 'RESPONDER') {
      if (!selectedUnit) {
        setError('Please select a responder unit.');
        return;
      }
      if (!responderPassword) {
        setError('Please enter your responder unit passcode.');
        return;
      }
      if (responderPassword !== 'resp123') {
        setError('Invalid unit passcode. Use resp123 or click "Fill Demo".');
        return;
      }

      setIsSubmitting(true);
      setTimeout(() => {
        login({
          role: 'RESPONDER',
          displayName: selectedUnit.callsign,
          identifier: selectedUnit.name,
          unitId: selectedUnit.id,
          remember: rememberMe
        });
      }, 220);
      return;
    }

    // USER role
    const nameTrimmed = userName.trim();
    if (!nameTrimmed) {
      setError('Please enter your name or citizen ID.');
      return;
    }
    if (!userPassword || userPassword.length < 4) {
      setError('Please enter a password or PIN (at least 4 characters).');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      login({
        role: 'USER',
        displayName: nameTrimmed,
        identifier: nameTrimmed,
        nodeAssigned: userNode,
        remember: rememberMe
      });
    }, 220);
  };

  const gwConnected = gatewayState.connectionStatus === 'CONNECTED' || gatewayState.isConnected;

  return (
    <div className={`login-page-root role-theme-${activeConfig.accentVar}`}>
      {/* Minimal Tactical Header */}
      <header className="login-topbar">
        <div className="nav-brand-container">
          <div className="nav-logo-icon">
            <Radio className="brand-icon" size={22} />
            <span className="rf-tag">433 MHz</span>
          </div>
          <div className="brand-text">
            <div className="brand-title login-brand-title">RESQMESH</div>
            <div className="brand-subtitle">Resilient Emergency &amp; SOS Mesh Network</div>
          </div>
        </div>

        <div className="login-topbar-right">
          <div className={`gateway-pill ${gwConnected ? 'connected' : 'disconnected'}`}>
            <span className={`live-beacon ${gwConnected ? 'green' : 'red'}`}></span>
            <Wifi size={13} />
            <span>GW: {gatewayState.connectionStatus || (gwConnected ? 'CONNECTED' : 'OFFLINE')}</span>
          </div>

          <button
            type="button"
            className={`login-theme-btn ${themeMode === 'light' ? 'light' : 'dark'}`}
            onClick={toggleThemeMode}
            title={themeMode === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            aria-label="Toggle color theme"
          >
            {themeMode === 'light' ? <Sun size={15} /> : <Moon size={15} />}
            <span>{themeMode === 'light' ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </header>

      {/* Main Split Container */}
      <main className="login-main-grid">
        {/* Left: Brand & LoRa Mesh Visual Panel */}
        <section className="login-hero-panel">
          <div className="login-hero-badge">
            <Cpu size={13} />
            <span>ESP32 • LoRa SX1278 • 433 MHz MULTI-HOP</span>
          </div>

          <h1 className="login-hero-title">
            Emergency Communication
            <span className="login-hero-accent"> When Every Second Matters.</span>
          </h1>

          <p className="login-hero-description">
            Choose your portal to access the RESQMESH command center, coordinate field rescue units,
            or transmit resilient SOS alerts across the off-grid 433 MHz mesh network.
          </p>

          {/* Animated Mesh Topology Strip */}
          <div className="login-mesh-card">
            <div className="login-mesh-header">
              <Activity size={13} />
              <span>LIVE RELAY ARCHITECTURE</span>
            </div>
            <div className="login-mesh-diagram">
              <div className="login-mesh-node">
                <div className="mesh-node-circle user-node">
                  <Radio size={18} />
                </div>
                <span className="mesh-node-label">NODE 01</span>
                <span className="mesh-node-sub">User SOS</span>
              </div>

              <div className="login-mesh-link">
                <span className="mesh-signal-dot"></span>
                <span className="mesh-link-tag">433 MHz</span>
              </div>

              <div className="login-mesh-node">
                <div className="mesh-node-circle relay-node">
                  <Navigation size={18} />
                </div>
                <span className="mesh-node-label">NODE 02</span>
                <span className="mesh-node-sub">Relay</span>
              </div>

              <div className="login-mesh-link">
                <span className="mesh-signal-dot delayed"></span>
                <span className="mesh-link-tag">Multi-Hop</span>
              </div>

              <div className="login-mesh-node">
                <div className="mesh-node-circle gateway-node">
                  <ShieldCheck size={18} />
                </div>
                <span className="mesh-node-label">NODE 03</span>
                <span className="mesh-node-sub">Gateway</span>
              </div>
            </div>
          </div>

          {/* Role-Aware Highlights */}
          <div className="login-highlights">
            <div className="login-highlights-title">
              <ActiveRoleIcon size={15} />
              <span>{activeConfig.label.toUpperCase()} PORTAL CAPABILITIES</span>
            </div>
            <ul className="login-highlights-list">
              {activeConfig.highlights.map((item, idx) => (
                <li key={idx}>
                  <span className="login-highlight-bullet"></span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Right: Role Selection & Login Card */}
        <section className="login-card-wrapper">
          <div className="tactical-card login-card">
            <div className="login-card-top">
              <span className={`login-role-pill accent-${activeConfig.accentVar}`}>
                {activeConfig.badge}
              </span>
              <h2 className="login-card-title">{activeConfig.title}</h2>
              <p className="login-card-subtitle">{activeConfig.subtitle}</p>
            </div>

            {/* Role Picker Cards */}
            <div className="login-role-picker" role="tablist" aria-label="Select login role">
              {ROLE_ORDER.map((roleKey) => {
                const cfg = ROLE_CONFIG[roleKey];
                const Icon = cfg.icon;
                const isActive = selectedRole === roleKey;
                return (
                  <button
                    key={roleKey}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`login-role-option role-${cfg.accentVar} ${isActive ? 'active' : ''}`}
                    onClick={() => handleRoleSwitch(roleKey)}
                  >
                    <div className="login-role-icon-wrap">
                      <Icon size={18} />
                    </div>
                    <div className="login-role-option-text">
                      <span className="login-role-name">{cfg.label}</span>
                      <span className="login-role-desc">{cfg.shortDesc}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Login Form */}
            <form className="login-form" onSubmit={handleSubmit} noValidate>
              {selectedRole === 'ADMIN' && (
                <>
                  <div className="login-field">
                    <label htmlFor="admin-id">Admin Email or ID</label>
                    <div className="login-input-wrap">
                      <Mail size={16} className="login-input-icon" />
                      <input
                        id="admin-id"
                        type="text"
                        autoComplete="username"
                        placeholder="admin@resqmesh.gov"
                        value={adminId}
                        onChange={(e) => setAdminId(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="login-field">
                    <label htmlFor="admin-pass">Command Passcode</label>
                    <div className="login-input-wrap">
                      <Lock size={16} className="login-input-icon" />
                      <input
                        id="admin-pass"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="Enter admin passcode"
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="login-eye-btn"
                        onClick={() => setShowPassword(prev => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                </>
              )}

              {selectedRole === 'RESPONDER' && (
                <>
                  <div className="login-field">
                    <label htmlFor="responder-unit">Assigned Field Unit</label>
                    <div className="login-input-wrap">
                      <UserCheck size={16} className="login-input-icon" />
                      <select
                        id="responder-unit"
                        value={selectedUnitId}
                        onChange={(e) => setSelectedUnitId(e.target.value)}
                      >
                        {responders.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.callsign} — {r.name} ({r.status})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="login-field">
                    <label htmlFor="responder-pass">Unit Dispatch Passcode</label>
                    <div className="login-input-wrap">
                      <Lock size={16} className="login-input-icon" />
                      <input
                        id="responder-pass"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="Enter unit passcode"
                        value={responderPassword}
                        onChange={(e) => setResponderPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="login-eye-btn"
                        onClick={() => setShowPassword(prev => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                </>
              )}

              {selectedRole === 'USER' && (
                <>
                  <div className="login-field">
                    <label htmlFor="user-name">Full Name or Citizen ID</label>
                    <div className="login-input-wrap">
                      <User size={16} className="login-input-icon" />
                      <input
                        id="user-name"
                        type="text"
                        autoComplete="name"
                        placeholder="e.g. Elena Rostova or USR-4091"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="login-field">
                    <label htmlFor="user-node">Device / Node Pairing</label>
                    <div className="login-input-wrap">
                      <Radio size={16} className="login-input-icon" />
                      <select
                        id="user-node"
                        value={userNode}
                        onChange={(e) => setUserNode(e.target.value)}
                      >
                        <option value="MOBILE_CLIENT">Mobile Web Client (GPS / Manual)</option>
                        <option value="NODE 01">ESP32 Node 01 (433 MHz LoRa Button)</option>
                      </select>
                    </div>
                  </div>

                  <div className="login-field">
                    <label htmlFor="user-pass">Password or PIN</label>
                    <div className="login-input-wrap">
                      <Lock size={16} className="login-input-icon" />
                      <input
                        id="user-pass"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="Enter password or 4+ digit PIN"
                        value={userPassword}
                        onChange={(e) => setUserPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="login-eye-btn"
                        onClick={() => setShowPassword(prev => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* Remember Session & Demo Autofill */}
              <div className="login-form-options">
                <label className="login-remember">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Keep me signed in</span>
                </label>

                <button
                  type="button"
                  className="login-demo-fill-btn"
                  onClick={handleFillDemo}
                >
                  <Sparkles size={13} />
                  <span>Fill Demo</span>
                </button>
              </div>

              {/* Error Banner */}
              {error && (
                <div className="login-error-banner" role="alert">
                  <AlertCircle size={15} />
                  <span>{error}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                className={`login-submit-btn btn-role-${activeConfig.accentVar}`}
                disabled={isSubmitting}
              >
                <span>
                  {isSubmitting
                    ? `Entering ${activeConfig.label} Portal...`
                    : `Sign in as ${activeConfig.label}`}
                </span>
                <ArrowRight size={17} />
              </button>
            </form>

            {/* Demo Credentials Hint Box */}
            <div className="login-hint-box">
              <div className="login-hint-label">Demo Access ({activeConfig.label})</div>
              <div className="login-hint-value font-mono">{activeConfig.demoHint}</div>
            </div>

            <div className="login-footnote">
              Local demo authentication portal • No external credentials stored
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
