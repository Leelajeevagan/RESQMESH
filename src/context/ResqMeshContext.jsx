import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  HARDWARE_NODES, 
  REAL_HARDWARE_INCIDENT, 
  DEMO_SIMULATED_INCIDENTS,
  INITIAL_RESPONDERS,
  INITIAL_USERS 
} from '../services/mockData';
import { webSerialService } from '../services/webSerialService';
import { audioService } from '../services/audioService';

const ResqMeshContext = createContext(null);

export function ResqMeshProvider({ children }) {
  // Authentication & Role-Based Access Control
  // Roles: 'USER' | 'RESPONDER' | 'ADMIN'
  const [authUser, setAuthUser] = useState(() => {
    try {
      const saved =
        localStorage.getItem('resqmesh_auth') ||
        sessionStorage.getItem('resqmesh_auth');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [currentRole, setCurrentRole] = useState(() => {
    try {
      const saved =
        localStorage.getItem('resqmesh_auth') ||
        sessionStorage.getItem('resqmesh_auth');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.role) return parsed.role;
      }
    } catch {
      // ignore parse errors
    }
    return localStorage.getItem('resqmesh_role') || 'ADMIN';
  });

  // Strict DEMO MODE separation
  const [demoMode, setDemoMode] = useState(false);

  // Color Mode: 'dark' | 'light'
  // In Light mode: Lavender + Sky Blue collaboration
  // In Dark mode: Jet Black + Fiery Orange + Emergency Red + tactical accents
  const [themeMode, setThemeMode] = useState(() => {
    return localStorage.getItem('resqmesh_theme_mode') || 'dark';
  });

  // Background Theme Preset: 'cyber-mesh' | 'aurora' | 'stealth' | 'sapphire'
  const [bgTheme, setBgTheme] = useState(() => {
    return localStorage.getItem('resqmesh_bg_theme') || 'cyber-mesh';
  });

  // Sound settings
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Hardware Nodes (Exactly 3 nodes)
  const [nodes, setNodes] = useState(HARDWARE_NODES);

  // Responders
  const [responders, setResponders] = useState(INITIAL_RESPONDERS);

  // Users
  const [users, setUsers] = useState(INITIAL_USERS);

  // Emergencies State
  const [emergencies, setEmergencies] = useState(() => {
    const saved = localStorage.getItem('resqmesh_emergencies');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Filter out legacy static mocks if present
          const valid = parsed.filter(e => !e.isDemo && e.id !== 'inc-real-001');
          return valid;
        }
      } catch (e) {
        console.warn('Failed parsing cached emergencies:', e);
      }
    }
    return [];
  });

  // Selected Emergency for modal / deep dive
  const [selectedEmergencyId, setSelectedEmergencyId] = useState(null);

  // Navigation tab for Admin Command Center
  const [adminTab, setAdminTab] = useState('dashboard');

  // Gateway Hardware State
  const [gatewayState, setGatewayState] = useState({
    isConnected: webSerialService.isConnected,
    isConnecting: webSerialService.isConnecting,
    connectionStatus: webSerialService.connectionStatus,
    portName: webSerialService.connectedPortName,
    baudRate: 115200,
    frequency: '433 MHz',
    error: webSerialService.error,
    packetsReceived: webSerialService.packetsReceived,
    lastPacket: webSerialService.lastPacket,
    rawLogs: webSerialService.getRawLogs()
  });

  // Downlink Buzzer state for Node 01
  const [buzzerTriggered, setBuzzerTriggered] = useState(false);

  // Persist role
  useEffect(() => {
    localStorage.setItem('resqmesh_role', currentRole);
  }, [currentRole]);

  // Persist theme mode: 'dark' or 'light'
  useEffect(() => {
    localStorage.setItem('resqmesh_theme_mode', themeMode);
    document.documentElement.setAttribute('data-theme-mode', themeMode);
  }, [themeMode]);

  // Persist background theme & apply data-bg-theme attribute
  useEffect(() => {
    localStorage.setItem('resqmesh_bg_theme', bgTheme);
    document.documentElement.setAttribute('data-bg-theme', bgTheme);
  }, [bgTheme]);

  // Persist non-demo emergencies
  useEffect(() => {
    const realOnly = emergencies.filter(e => !e.isDemo);
    localStorage.setItem('resqmesh_emergencies', JSON.stringify(realOnly));
  }, [emergencies]);

  // Subscribe to Backend Serial Bridge events
  useEffect(() => {
    const unsubscribe = webSerialService.subscribe((event, data) => {
      if (event === 'status_change') {
        setGatewayState(prev => ({
          ...prev,
          isConnected: data.isConnected,
          isConnecting: data.isConnecting,
          connectionStatus: data.status,
          portName: data.port,
          baudRate: data.baudRate || prev.baudRate,
          error: data.error
        }));
      } else if (event === 'packet_received') {
        handleIncomingHardwarePacket(data);
      } else if (event === 'heartbeat_received') {
        const nodeId = data?.nodeId || 'node-01';
        setNodeHeartbeats(prev => ({ ...prev, [nodeId]: Date.now() }));
        setNodes(prev => prev.map(n => {
          if (n.id === nodeId) {
            return {
              ...n,
              status: 'ONLINE',
              lastSeen: 'Just now (Heartbeat)'
            };
          }
          return n;
        }));
      } else if (event === 'log_added') {
        setGatewayState(prev => ({
          ...prev,
          packetsReceived: webSerialService.packetsReceived,
          lastPacket: webSerialService.lastPacket,
          rawLogs: [...webSerialService.getRawLogs()]
        }));
      } else if (event === 'emergencies_init') {
        if (Array.isArray(data)) {
          setEmergencies(data);
        }
      }
    });

    return unsubscribe;
  }, []);

  // Node liveness timestamps
  const [nodeHeartbeats, setNodeHeartbeats] = useState({
    'node-01': Date.now(),
    'node-02': Date.now(),
    'node-03': Date.now()
  });

  // Mesh Watchdog Timer settings (DISABLED by default so nodes stay ONLINE and don't randomly disconnect)
  const [watchdogEnabled, setWatchdogEnabled] = useState(false);
  const [watchdogTimeoutSec, setWatchdogTimeoutSec] = useState(60); // 60s timeout if user enables it

  // Auto Wi-Fi probe for Node 01 Access Point (DISABLED by default to avoid false disconnects when laptop is on home Wi-Fi)
  const [autoWifiProbe, setAutoWifiProbe] = useState(false);

  // Background Watchdog Sweep (only runs if user explicitly turns ON the watchdog)
  useEffect(() => {
    if (!watchdogEnabled) return;

    const intervalId = setInterval(() => {
      const now = Date.now();
      const timeoutMs = watchdogTimeoutSec * 1000;

      setNodes(prev => prev.map(n => {
        // Node 03 is tied directly to USB serial state
        if (n.id === 'node-03') return n;

        const lastBeat = nodeHeartbeats[n.id] || 0;
        const elapsed = now - lastBeat;

        if (elapsed > timeoutMs && n.status === 'ONLINE') {
          return {
            ...n,
            status: 'DISCONNECTED',
            lastSeen: `No carrier for ${Math.round(elapsed / 1000)}s`
          };
        }
        return n;
      }));
    }, 5000);

    return () => clearInterval(intervalId);
  }, [watchdogEnabled, watchdogTimeoutSec, nodeHeartbeats]);

  // Background Wi-Fi AP probe for Node 01 (only if explicitly enabled)
  useEffect(() => {
    if (!autoWifiProbe) return;

    const intervalId = setInterval(async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 1600);
        const res = await fetch('http://192.168.4.1/status', {
          signal: controller.signal,
          mode: 'cors'
        });
        clearTimeout(timeoutId);
        if (res.ok) {
          setNodeStatus('node-01', 'ONLINE');
          setNodeHeartbeats(prev => ({ ...prev, 'node-01': Date.now() }));
        }
      } catch (e) {
        // Ignore background failure so it NEVER forces disconnect unexpectedly
      }
    }, 10000);

    return () => clearInterval(intervalId);
  }, [autoWifiProbe]);

  // Synchronize Node 03 hardware status directly with USB serial connection state
  useEffect(() => {
    setNodes(prev => prev.map(n => {
      if (n.id === 'node-03') {
        const isOnline = !!gatewayState.isConnected;
        return {
          ...n,
          status: isOnline ? 'ONLINE' : 'DISCONNECTED',
          lastSeen: isOnline ? 'Real-time (USB Link)' : 'Hardware Disconnected',
          serialPort: gatewayState.portName || 'COM8'
        };
      }
      return n;
    }));
  }, [gatewayState.isConnected, gatewayState.portName]);

  // Node liveness / ping states
  const [nodePingStates, setNodePingStates] = useState({});

  // Toggle node status (ONLINE <-> DISCONNECTED)
  const toggleNodeStatus = (nodeId) => {
    setNodes(prev => prev.map(n => {
      if (n.id === nodeId) {
        const nextStatus = n.status === 'ONLINE' ? 'DISCONNECTED' : 'ONLINE';
        if (nextStatus === 'ONLINE') {
          setNodeHeartbeats(hb => ({ ...hb, [nodeId]: Date.now() }));
        }
        return {
          ...n,
          status: nextStatus,
          lastSeen: nextStatus === 'ONLINE' ? 'Just now' : 'Disconnected (Offline)'
        };
      }
      return n;
    }));
  };

  // Set explicit status for a node
  const setNodeStatus = (nodeId, status) => {
    if (status === 'ONLINE') {
      setNodeHeartbeats(hb => ({ ...hb, [nodeId]: Date.now() }));
    }
    setNodes(prev => prev.map(n => {
      if (n.id === nodeId) {
        return {
          ...n,
          status,
          lastSeen: status === 'ONLINE' ? 'Just now' : 'Disconnected (Offline)'
        };
      }
      return n;
    }));
  };

  // Active ping / health check for hardware nodes
  const pingNode = async (nodeId) => {
    setNodePingStates(prev => ({ ...prev, [nodeId]: 'PINGING' }));

    if (nodeId === 'node-01') {
      // Check physical Node 1 via its Wi-Fi AP endpoint (192.168.4.1/status)
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2200);
        const res = await fetch('http://192.168.4.1/status', { 
          signal: controller.signal,
          mode: 'cors' 
        });
        clearTimeout(timeoutId);
        if (res.ok) {
          setNodeStatus('node-01', 'ONLINE');
          setNodePingStates(prev => ({ ...prev, [nodeId]: 'SUCCESS' }));
          return true;
        }
      } catch (err) {
        console.warn('[PING] Node 01 unreachable on 192.168.4.1:', err.message);
      }
      // If probe failed (e.g. Node 1 unplugged or Wi-Fi unreachable):
      setNodeStatus('node-01', 'DISCONNECTED');
      setNodePingStates(prev => ({ ...prev, [nodeId]: 'FAILED' }));
      return false;
    } else if (nodeId === 'node-02') {
      // Node 02 Relay: if toggled or pinged, check RF mesh
      setNodePingStates(prev => ({ ...prev, [nodeId]: 'FAILED' }));
      setNodeStatus('node-02', 'DISCONNECTED');
      return false;
    } else if (nodeId === 'node-03') {
      try {
        await webSerialService.connectGateway();
        if (webSerialService.isConnected) {
          setNodeStatus('node-03', 'ONLINE');
          setNodePingStates(prev => ({ ...prev, [nodeId]: 'SUCCESS' }));
          return true;
        } else {
          setNodeStatus('node-03', 'DISCONNECTED');
          setNodePingStates(prev => ({ ...prev, [nodeId]: 'FAILED' }));
          return false;
        }
      } catch (err) {
        setNodeStatus('node-03', 'DISCONNECTED');
        setNodePingStates(prev => ({ ...prev, [nodeId]: 'FAILED' }));
        return false;
      }
    }
  };

  // Handle incoming hardware packet from physical Node 03
  const handleIncomingHardwarePacket = (packetData) => {
    audioService.playRadioSquelch();
    setTimeout(() => {
      audioService.playEmergencyAlarm();
    }, 150);

    // Refresh node heartbeats on valid LoRa packet
    setNodeHeartbeats(prev => ({
      ...prev,
      'node-01': Date.now(),
      'node-02': Date.now()
    }));

    // Refresh nodes: real LoRa packet transmitted from Node 1 through Node 2
    setNodes(prev => prev.map(n => {
      if (n.id === 'node-01' || n.id === 'node-02') {
        return {
          ...n,
          status: 'ONLINE',
          lastSeen: 'Just now'
        };
      }
      return n;
    }));

    setEmergencies(prev => {
      // 1. Check if an item with the exact same unique ID already exists
      const exactIndex = prev.findIndex(e => e.id === packetData.id);
      if (exactIndex >= 0) {
        const updated = [...prev];
        updated[exactIndex] = {
          ...updated[exactIndex],
          ...packetData
        };
        return updated;
      }

      // 2. Debounce rapid duplicate RF frames (< 2500ms) of the exact same button press
      const nowMs = Date.now();
      const recentIndex = prev.findIndex(e => {
        if (e.requestId !== packetData.requestId) return false;
        const msgTime = new Date(e.createdAt || e.timestamp).getTime();
        return (nowMs - msgTime) < 2500;
      });

      if (recentIndex >= 0) {
        const updated = [...prev];
        updated[recentIndex] = {
          ...updated[recentIndex],
          ...packetData,
          id: updated[recentIndex].id,
          createdAt: updated[recentIndex].createdAt,
          timeDisplay: updated[recentIndex].timeDisplay || packetData.timeDisplay
        };
        return updated;
      }

      // 3. A NEW distinct hardware message arrives -> prepend to queue!
      return [packetData, ...prev];
    });
  };

  // User submits a Mobile SOS from phone
  const submitUserEmergency = ({ emergencyType, peopleAffected, description, locationCoords }) => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const reqId = `RQ-MOB-${randomNum}`;

    let locSource = 'UNKNOWN';
    let locDisplay = 'LOCATION UNAVAILABLE';
    let lat = null;
    let lon = null;

    if (locationCoords && locationCoords.latitude != null && locationCoords.longitude != null) {
      locSource = 'MOBILE_GPS';
      lat = locationCoords.latitude;
      lon = locationCoords.longitude;
      locDisplay = `${lat.toFixed(4)}° N, ${lon.toFixed(4)}° W`;
    }

    const newEmergency = {
      id: `inc-mob-${Date.now()}`,
      requestId: reqId,
      source: 'MOBILE',
      userId: 'usr-current',
      userName: 'Mobile User (Self)',
      emergencyType: emergencyType || 'GENERAL',
      emergencyTypeLabel: `${emergencyType} EMERGENCY`,
      status: 'ACTIVE',
      description: description || 'Mobile web emergency dispatch request.',
      peopleAffected: Number(peopleAffected) || 1,
      latitude: lat,
      longitude: lon,
      locationSource: locSource,
      locationDisplay: locDisplay,
      rssi: 'N/A', // Mobile direct web gateway
      snr: 'N/A',
      networkPath: 'Direct Web Mesh Gateway',
      frequency: 'N/A',
      rawPacket: 'N/A',
      createdAt: new Date().toISOString(),
      acknowledgedAt: null,
      assignedResponderId: null,
      resolvedAt: null,
      isDemo: false
    };

    audioService.playEmergencyAlarm();
    setEmergencies(prev => [newEmergency, ...prev]);
    return newEmergency;
  };

  // Admin Acknowledges Emergency
  const acknowledgeEmergency = (id) => {
    audioService.playAcknowledgeChime();
    setEmergencies(prev => prev.map(item => {
      if (item.id === id || item.requestId === id) {
        return {
          ...item,
          status: 'ACKNOWLEDGED',
          acknowledgedAt: new Date().toISOString()
        };
      }
      return item;
    }));

    const apiBase = webSerialService.getApiBaseUrl();
    fetch(`${apiBase}/api/emergencies/${id}/acknowledge`, { method: 'POST' }).catch(() => {});
  };

  // Admin Assigns Responder
  const assignResponder = (emergencyId, responderId) => {
    audioService.playRadioSquelch();
    const responder = responders.find(r => r.id === responderId);
    
    setEmergencies(prev => prev.map(item => {
      if (item.id === emergencyId || item.requestId === emergencyId) {
        return {
          ...item,
          status: 'ASSIGNED',
          assignedResponderId: responderId,
          assignedResponderCallsign: responder ? responder.callsign : null
        };
      }
      return item;
    }));

    // Update responder status to ASSIGNED
    setResponders(prev => prev.map(r => {
      if (r.id === responderId) {
        const em = emergencies.find(e => e.id === emergencyId || e.requestId === emergencyId);
        return {
          ...r,
          status: 'ASSIGNED',
          currentAssignment: em ? em.requestId : 'ACTIVE_INCIDENT'
        };
      }
      return r;
    }));

    const apiBase = webSerialService.getApiBaseUrl();
    fetch(`${apiBase}/api/emergencies/${emergencyId}/assign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ responderId, callsign: responder ? responder.callsign : null })
    }).catch(() => {});
  };

  // Admin / Responder Resolves Emergency
  const resolveEmergency = (emergencyId) => {
    audioService.playAcknowledgeChime();
    let freedResponderId = null;

    setEmergencies(prev => prev.map(item => {
      if (item.id === emergencyId || item.requestId === emergencyId) {
        freedResponderId = item.assignedResponderId;
        return {
          ...item,
          status: 'RESOLVED',
          resolvedAt: new Date().toISOString()
        };
      }
      return item;
    }));

    // Free up responder if assigned
    if (freedResponderId) {
      setResponders(prev => prev.map(r => {
        if (r.id === freedResponderId) {
          return {
            ...r,
            status: 'AVAILABLE',
            currentAssignment: null
          };
        }
        return r;
      }));
    }

    const apiBase = webSerialService.getApiBaseUrl();
    fetch(`${apiBase}/api/emergencies/${emergencyId}/resolve`, { method: 'POST' }).catch(() => {});
  };

  // Downlink Buzzer trigger for Node 01
  const triggerNode01Buzzer = () => {
    audioService.playBuzzerPulse();
    setBuzzerTriggered(true);
    webSerialService.addLog('TX', 'DOWNLINK CMD -> NODE 01: [BUZZER_ALERT_PULSE_2400HZ]');
    webSerialService.sendDownlink('CMD:BUZZER').catch(() => {});
    setTimeout(() => {
      setBuzzerTriggered(false);
    }, 2500);
  };

  // Toggle Demo Mode (adds or removes simulated demo records strictly)
  const toggleDemoMode = (enable) => {
    setDemoMode(enable);
  };

  // Authenticate user into a role-specific portal
  const login = ({ role, displayName, identifier, unitId = null, nodeAssigned = null, remember = true }) => {
    const normalizedRole = ['ADMIN', 'RESPONDER', 'USER'].includes(role) ? role : 'USER';
    const sessionData = {
      role: normalizedRole,
      displayName: displayName || identifier || normalizedRole,
      identifier: identifier || '',
      unitId,
      nodeAssigned,
      loggedInAt: new Date().toISOString()
    };

    setAuthUser(sessionData);
    setCurrentRole(normalizedRole);
    setSelectedEmergencyId(null);
    if (normalizedRole === 'ADMIN') {
      setAdminTab('dashboard');
    }

    try {
      localStorage.removeItem('resqmesh_auth');
      sessionStorage.removeItem('resqmesh_auth');
      const store = remember ? localStorage : sessionStorage;
      store.setItem('resqmesh_auth', JSON.stringify(sessionData));
    } catch {
      // ignore storage quota errors
    }
  };

  // Clear active session and return to login screen
  const logout = () => {
    setAuthUser(null);
    setSelectedEmergencyId(null);
    setAdminTab('dashboard');
    try {
      localStorage.removeItem('resqmesh_auth');
      sessionStorage.removeItem('resqmesh_auth');
    } catch {
      // ignore storage errors
    }
  };

  // Visible emergencies list (filters demo data unless demoMode is on)
  const visibleEmergencies = demoMode 
    ? [...emergencies, ...DEMO_SIMULATED_INCIDENTS.filter(d => !emergencies.some(e => e.id === d.id))]
    : emergencies.filter(e => !e.isDemo);

  const selectedEmergency = visibleEmergencies.find(e => e.id === selectedEmergencyId) || null;

  return (
    <ResqMeshContext.Provider
      value={{
        authUser,
        isAuthenticated: Boolean(authUser),
        login,
        logout,
        currentRole,
        setCurrentRole,
        demoMode,
        toggleDemoMode,
        themeMode,
        setThemeMode,
        toggleThemeMode: () => setThemeMode(prev => prev === 'dark' ? 'light' : 'dark'),
        bgTheme,
        setBgTheme,
        soundEnabled,
        setSoundEnabled,
        nodes,
        setNodes,
        setNodeStatus,
        toggleNodeStatus,
        pingNode,
        nodePingStates,
        responders,
        setResponders,
        users,
        emergencies: visibleEmergencies,
        rawEmergenciesList: emergencies,
        selectedEmergency,
        setSelectedEmergencyId,
        adminTab,
        setAdminTab,
        gatewayState,
        buzzerTriggered,
        triggerNode01Buzzer,
        submitUserEmergency,
        acknowledgeEmergency,
        assignResponder,
        resolveEmergency,
        injectHardwarePacket: (p, r) => webSerialService.injectHardwarePacket(p, r),
        connectGateway: () => webSerialService.connectGateway(),
        disconnectGateway: () => webSerialService.disconnectGateway(),
        changeComPort: (port, baud) => webSerialService.changePort(port, baud),
        listAvailablePorts: () => webSerialService.listAvailablePorts(),
        watchdogEnabled,
        setWatchdogEnabled,
        watchdogTimeoutSec,
        setWatchdogTimeoutSec,
        autoWifiProbe,
        setAutoWifiProbe,
        nodeHeartbeats
      }}
    >
      {children}
    </ResqMeshContext.Provider>
  );
}

export function useResqMesh() {
  const context = useContext(ResqMeshContext);
  if (!context) {
    throw new Error('useResqMesh must be used within a ResqMeshProvider');
  }
  return context;
}
