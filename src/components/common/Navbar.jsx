import React, { useState, useEffect, useRef } from 'react';
import { 
  Radio, 
  ShieldAlert, 
  Wifi, 
  Volume2, 
  VolumeX, 
  Clock, 
  Sliders, 
  UserCheck, 
  Flame, 
  AlertOctagon,
  Cpu,
  Palette,
  Sparkles,
  Check,
  Sun,
  Moon,
  LogOut
} from 'lucide-react';
import { useResqMesh } from '../../context/ResqMeshContext';

const THEMES = [
  { id: 'cyber-mesh', name: 'Cyber Mesh', desc: 'Tactical Cyan & LoRa Violet Grid', color: '#00d2ff', dotColor: '#a855f7' },
  { id: 'aurora', name: 'Aurora Command', desc: 'Cosmic Emerald & Teal Aura', color: '#10b981', dotColor: '#06b6d4' },
  { id: 'sapphire', name: 'Midnight Sapphire', desc: 'Deep Oceanic Sapphire Glass', color: '#3b82f6', dotColor: '#6366f1' },
  { id: 'stealth', name: 'Obsidian Stealth', desc: 'Ultra-Dark Carbon Titanium', color: '#ff334b', dotColor: '#64748b' }
];

export default function Navbar() {
  const { 
    authUser,
    logout,
    currentRole, 
    setCurrentRole, 
    demoMode, 
    toggleDemoMode, 
    soundEnabled, 
    setSoundEnabled,
    emergencies,
    gatewayState,
    bgTheme,
    setBgTheme,
    themeMode,
    toggleThemeMode
  } = useResqMesh();

  const [timeStr, setTimeStr] = useState('');
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const themeRef = useRef(null);

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setTimeStr(d.toLocaleTimeString());
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Close theme menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (themeRef.current && !themeRef.current.contains(e.target)) {
        setThemeDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeSosCount = emergencies.filter(e => e.status === 'ACTIVE').length;
  const currentThemeObj = THEMES.find(t => t.id === bgTheme) || THEMES[0];

  return (
    <header className="tactical-navbar">
      <div className="nav-brand-container">
        <div className="nav-logo-icon">
          <Radio className="brand-icon" size={24} />
          <span className="rf-tag">433 MHz</span>
        </div>
        <div className="brand-text">
          <div className="brand-title">RESQMESH</div>
          <div className="brand-subtitle">Resilient Emergency &amp; SOS Mesh Network</div>
        </div>
      </div>

      {/* Middle Telemetry / Status Pill */}
      <div className="nav-center-telemetry">
        <div className={`status-pill ${activeSosCount > 0 ? 'critical-active' : 'normal'}`}>
          <span className={`live-beacon ${activeSosCount > 0 ? 'red' : 'green'}`}></span>
          <span className="status-label">
            {activeSosCount > 0 ? `ACTIVE SOS: ${activeSosCount}` : 'MESH STANDBY'}
          </span>
        </div>

        <div className="freq-pill">
          <Cpu size={14} className="text-cyan" />
          <span>LoRa: <strong>433 MHz</strong></span>
        </div>

        {/* Hardware / Backend Connection Indicator */}
        <div 
          className={`gateway-pill ${
            gatewayState.connectionStatus === 'CONNECTED' 
              ? 'connected' 
              : gatewayState.connectionStatus === 'CONNECTING' 
                ? 'connecting' 
                : 'disconnected'
          }`}
          title={gatewayState.error || (gatewayState.isConnected ? `Node 03 connected on ${gatewayState.portName || 'COM8'}` : 'Node 03 gateway disconnected')}
        >
          <span className={`live-beacon ${
            gatewayState.connectionStatus === 'CONNECTED' 
              ? 'green' 
              : gatewayState.connectionStatus === 'CONNECTING' 
                ? 'amber' 
                : 'red'
          }`}></span>
          <Wifi size={14} />
          <span>GW: {gatewayState.connectionStatus || (gatewayState.isConnected ? 'CONNECTED' : 'DISCONNECTED')}</span>
        </div>

        {/* DEMO / SIMULATION INDICATOR */}
        {demoMode && (
          <div className="demo-banner-badge" title="Simulated records active for testing. Does not affect real hardware integrity.">
            <span className="demo-dot"></span>
            <span>DEMO / SIMULATION</span>
          </div>
        )}
      </div>

      {/* Right Controls: Dark/White Switch, Theme Picker, Audio, Demo Toggle, Role Switcher */}
      <div className="nav-controls">
        <div className="time-display">
          <Clock size={13} className="text-dim" />
          <span className="font-mono text-muted">{timeStr}</span>
        </div>

        {/* DARK / WHITE THEME SWITCHER */}
        <button 
          className={`theme-mode-toggle-btn ${themeMode === 'light' ? 'mode-light' : 'mode-dark'}`}
          onClick={toggleThemeMode}
          title={themeMode === 'light' ? 'Switch to Dark Mode (Black, Orange & Red)' : 'Switch to White Mode (Lavender & Sky Blue)'}
          aria-label="Toggle Dark and White mode"
        >
          {themeMode === 'light' ? (
            <>
              <Sun size={15} className="text-amber" />
              <span className="mode-text">WHITE (LAVENDER &amp; SKYBLUE)</span>
            </>
          ) : (
            <>
              <Moon size={15} className="text-orange" />
              <span className="mode-text">DARK (BLACK, ORANGE &amp; RED)</span>
            </>
          )}
        </button>

        {/* BACKGROUND THEME PICKER BUTTON */}
        <div className="theme-picker-container" ref={themeRef}>
          <button 
            className="theme-selector-btn"
            onClick={() => setThemeDropdownOpen(!themeDropdownOpen)}
            title="Fine-tune Background Ambient Aura"
          >
            <Palette size={15} style={{ color: currentThemeObj.color }} />
            <span className="theme-btn-label">{currentThemeObj.name}</span>
            <span className="theme-color-indicator" style={{ background: currentThemeObj.color }}></span>
          </button>

          {/* Theme Dropdown Menu */}
          {themeDropdownOpen && (
            <div className="theme-dropdown-menu">
              <div className="theme-dropdown-header">
                <Sparkles size={13} className="text-cyan" />
                <span>SELECT AMBIENT PATTERN</span>
              </div>
              <div className="theme-options-list">
                {THEMES.map((theme) => {
                  const isSelected = bgTheme === theme.id;
                  return (
                    <button
                      key={theme.id}
                      className={`theme-option-item ${isSelected ? 'selected' : ''}`}
                      onClick={() => {
                        setBgTheme(theme.id);
                        setThemeDropdownOpen(false);
                      }}
                    >
                      <div className="theme-option-left">
                        <div className="theme-dual-dots">
                          <span className="dot-primary" style={{ background: theme.color }}></span>
                          <span className="dot-secondary" style={{ background: theme.dotColor }}></span>
                        </div>
                        <div>
                          <div className="theme-name">{theme.name}</div>
                          <div className="theme-sub">{theme.desc}</div>
                        </div>
                      </div>
                      {isSelected && <Check size={16} className="text-cyan" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Sound Mute Toggle */}
        <button 
          className={`control-btn ${soundEnabled ? 'active' : ''}`}
          onClick={() => setSoundEnabled(!soundEnabled)}
          title={soundEnabled ? 'Alert Audio On' : 'Alert Audio Muted'}
          aria-label="Toggle Sound"
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>

        {/* Demo Mode Switch */}
        <button 
          className={`demo-toggle-btn ${demoMode ? 'demo-active' : ''}`}
          onClick={() => toggleDemoMode(!demoMode)}
          title="Toggle Simulation Data for UI Testing"
        >
          <Sliders size={14} />
          <span>{demoMode ? 'SIM ON' : 'SIM OFF'}</span>
        </button>

        {/* Role Selector (Admins can preview portals; others see locked role) */}
        {authUser?.role === 'ADMIN' ? (
          <div className="role-switcher">
            <span className="role-label">VIEW:</span>
            <div className="role-buttons">
              <button
                className={`role-tab ${currentRole === 'ADMIN' ? 'active admin' : ''}`}
                onClick={() => setCurrentRole('ADMIN')}
              >
                ADMIN
              </button>
              <button
                className={`role-tab ${currentRole === 'RESPONDER' ? 'active resp' : ''}`}
                onClick={() => setCurrentRole('RESPONDER')}
              >
                RESPONDER
              </button>
              <button
                className={`role-tab ${currentRole === 'USER' ? 'active user' : ''}`}
                onClick={() => setCurrentRole('USER')}
              >
                USER
              </button>
            </div>
          </div>
        ) : (
          <div className={`nav-session-pill role-${(authUser?.role || currentRole).toLowerCase()}`}>
            <span className="nav-session-role">{authUser?.role || currentRole}</span>
            <span className="nav-session-name">{authUser?.displayName}</span>
          </div>
        )}

        {/* Sign Out Button */}
        <button
          className="nav-logout-btn"
          onClick={logout}
          title={`Sign out (${authUser?.displayName || currentRole})`}
          aria-label="Sign out"
        >
          <LogOut size={14} />
          <span>Sign Out</span>
        </button>
      </div>
    </header>
  );
}
